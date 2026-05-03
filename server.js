// ============================================
// ADAPTIVE LEARNING PLATFORM — MongoDB Backend
// server.js  v4.0  (with Admin API)
// ============================================

const express  = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const cors     = require('cors');

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.static(__dirname));

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME   = process.env.DB_NAME   || 'adaptive_learning';

let db;
async function getDB() {
  if (!db) {
    const client = new MongoClient(MONGO_URI);
    await client.connect();
    db = client.db(DB_NAME);
    console.log(`✅ MongoDB connected → ${DB_NAME}`);
  }
  return db;
}

function getRecommendedLevel(avg) {
  if (avg == null) return 'Basic';
  if (avg < 40)   return 'Basic';
  if (avg <= 75)  return 'Intermediate';
  return 'Advanced';
}

async function buildStudentProgress(database, studentId) {
  const oid = typeof studentId === 'string' ? new ObjectId(studentId) : studentId;
  const student = await database.collection('students').findOne({ _id: oid });
  if (!student) return null;

  const results = await database.collection('results')
    .find({ student_id: oid }).sort({ attempted_at: -1 }).toArray();

  const scores    = results.map(r => r.score);
  const avg_score = scores.length ? Math.round((scores.reduce((a,b)=>a+b,0)/scores.length)*10)/10 : 0;
  const best_score= scores.length ? Math.max(...scores) : null;

  const enrichedResults = await Promise.all(results.map(async r => {
    const assessment = await database.collection('assessments').findOne({ _id: r.assessment_id });
    const course     = assessment ? await database.collection('courses').findOne({ _id: assessment.course_id }) : null;
    return {
      result_id: r._id.toString(), score: r.score, attempted_at: r.attempted_at,
      assessment_title: assessment?.title||'', max_score: assessment?.max_score||100,
      course_title: course?.title||'', level: course?.level||'',
      category: course?.category||'', icon: course?.icon||'📚',
    };
  }));

  return {
    student_id: student._id.toString(), name: student.name, email: student.email,
    xp: student.xp||0, current_streak: student.current_streak||0, last_login: student.last_login,
    avg_score, best_score, total_assessments: results.length,
    recommended_level: getRecommendedLevel(avg_score), results: enrichedResults,
  };
}

// ── ROUTES ─────────────────────────────────────

app.get('/api/health', (_, res) => res.json({ status:'ok', timestamp:new Date(), version:'4.0', db:'MongoDB' }));

// ── COURSES ───────────────────────────────────
app.get('/api/courses', async (req, res) => {
  try {
    const database = await getDB();
    const courses  = await database.collection('courses').find().toArray();
    const lo = { Basic:1, Intermediate:2, Advanced:3 };
    const enriched = await Promise.all(courses.map(async c => {
      const assessments   = await database.collection('assessments').find({ course_id:c._id }).toArray();
      const assessmentIds = assessments.map(a=>a._id);
      const results       = await database.collection('results').find({ assessment_id:{$in:assessmentIds} }).toArray();
      const avg = results.length ? Math.round((results.reduce((s,r)=>s+r.score,0)/results.length)*10)/10 : 0;
      return { ...c, course_id:c._id.toString(), assessment_count:assessments.length, avg_score:avg };
    }));
    enriched.sort((a,b)=>(lo[a.level]||0)-(lo[b.level]||0)||a.title.localeCompare(b.title));
    res.json({ success:true, data:enriched });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── STUDENTS ──────────────────────────────────
app.get('/api/students', async (req, res) => {
  try {
    const database = await getDB();
    const students = await database.collection('students').find().toArray();
    const profiles = await Promise.all(students.map(s => buildStudentProgress(database, s._id)));
    profiles.sort((a,b)=>(b.avg_score||0)-(a.avg_score||0));
    res.json({ success:true, data:profiles });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

app.get('/api/students/:id', async (req, res) => {
  try {
    const database = await getDB();
    const profile  = await buildStudentProgress(database, req.params.id);
    if (!profile) return res.status(404).json({ success:false, error:'Student not found' });
    res.json({ success:true, data:profile });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

app.post('/api/students', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name||!email||!password) return res.status(400).json({ success:false, error:'name, email, password required' });
    const database = await getDB();
    if (await database.collection('students').findOne({ email }))
      return res.status(409).json({ success:false, error:'Email already registered' });
    const now = new Date();
    const result = await database.collection('students').insertOne({
      name, email, password, xp:0, current_streak:1, last_login:now, created_at:now, recommended_level:'Basic',
    });
    const profile = await buildStudentProgress(database, result.insertedId);
    res.status(201).json({ success:true, data:profile });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── AUTH ──────────────────────────────────────
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email||!password) return res.status(400).json({ success:false, error:'Email and password required' });
    const database = await getDB();
    const user = await database.collection('students').findOne({ email });
    if (!user||user.password!==password) return res.status(401).json({ success:false, error:'Invalid credentials' });
    const today=new Date(); today.setHours(0,0,0,0);
    const last=user.last_login?new Date(user.last_login):null;
    if(last) last.setHours(0,0,0,0);
    let streak=user.current_streak||0;
    if(!last) streak=1;
    else { const d=Math.ceil(Math.abs(today-last)/86400000); streak=d===1?streak+1:1; }
    await database.collection('students').updateOne({ _id:user._id },{ $set:{ last_login:new Date(), current_streak:streak } });
    const profile = await buildStudentProgress(database, user._id);
    res.json({ success:true, data:profile });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── ADMIN AUTH ────────────────────────────────
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email||!password) return res.status(400).json({ success:false, error:'Email and password required' });
    const database = await getDB();
    const admin = await database.collection('admins').findOne({ email });
    if (!admin||admin.password!==password) return res.status(401).json({ success:false, error:'Invalid admin credentials' });
    await database.collection('admins').updateOne({ _id:admin._id },{ $set:{ last_login:new Date() } });
    res.json({ success:true, data:{ admin_id:admin._id.toString(), name:admin.name, email:admin.email, role:admin.role } });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── ADMIN: MANAGE STUDENTS ────────────────────
app.delete('/api/admin/students/:id', async (req, res) => {
  try {
    const database = await getDB();
    const oid = new ObjectId(req.params.id);
    await database.collection('students').deleteOne({ _id:oid });
    await database.collection('results').deleteMany({ student_id:oid });
    res.json({ success:true, message:'Student deleted' });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── ADMIN: MANAGE COURSES ─────────────────────
app.post('/api/admin/courses', async (req, res) => {
  try {
    const { title, description, category, level, duration_hours, icon } = req.body;
    if (!title||!level) return res.status(400).json({ success:false, error:'title and level required' });
    const database = await getDB();
    const result = await database.collection('courses').insertOne({
      title, description:description||'', category:category||'General',
      level, duration_hours:duration_hours||2, icon:icon||'📚', created_at:new Date(),
    });
    // Auto-create assessment
    await database.collection('assessments').insertOne({
      course_id:result.insertedId, title:`${title} — Assessment`, max_score:100,
    });
    res.status(201).json({ success:true, data:{ course_id:result.insertedId.toString(), title } });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

app.delete('/api/admin/courses/:id', async (req, res) => {
  try {
    const database = await getDB();
    const oid = new ObjectId(req.params.id);
    const assessments = await database.collection('assessments').find({ course_id:oid }).toArray();
    const aIds = assessments.map(a=>a._id);
    await database.collection('questions').deleteMany({ assessment_id:{$in:aIds} });
    await database.collection('results').deleteMany({ assessment_id:{$in:aIds} });
    await database.collection('assessments').deleteMany({ course_id:oid });
    await database.collection('courses').deleteOne({ _id:oid });
    res.json({ success:true, message:'Course deleted' });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── ADMIN: MANAGE QUESTIONS ───────────────────
app.post('/api/admin/questions', async (req, res) => {
  try {
    const { assessment_id, question_text, option_a, option_b, option_c, option_d, correct_opt } = req.body;
    if (!assessment_id||!question_text||!option_a||!option_b||!option_c||!option_d||!correct_opt)
      return res.status(400).json({ success:false, error:'All fields required' });
    const database = await getDB();
    const result = await database.collection('questions').insertOne({
      assessment_id:new ObjectId(assessment_id), question_text,
      option_a, option_b, option_c, option_d, correct_opt,
    });
    res.status(201).json({ success:true, data:{ question_id:result.insertedId.toString() } });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

app.delete('/api/admin/questions/:id', async (req, res) => {
  try {
    const database = await getDB();
    await database.collection('questions').deleteOne({ _id:new ObjectId(req.params.id) });
    res.json({ success:true, message:'Question deleted' });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── LEADERBOARD ───────────────────────────────
app.get('/api/leaderboard', async (req, res) => {
  try {
    const database = await getDB();
    const students = await database.collection('students').find().toArray();
    const profiles = await Promise.all(students.map(s=>buildStudentProgress(database,s._id)));
    profiles.sort((a,b)=>(b.xp||0)-(a.xp||0)||(b.avg_score||0)-(a.avg_score||0));
    res.json({ success:true, data:profiles.slice(0,10) });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── ASSESSMENTS ───────────────────────────────
app.get('/api/assessments', async (req, res) => {
  try {
    const database    = await getDB();
    const lo          = { Basic:1, Intermediate:2, Advanced:3 };
    const assessments = await database.collection('assessments').find().toArray();
    const enriched = await Promise.all(assessments.map(async a => {
      const course = await database.collection('courses').findOne({ _id:a.course_id });
      return { ...a, assessment_id:a._id.toString(), course_id:course?._id?.toString()||'',
        course_title:course?.title||'', level:course?.level||'', category:course?.category||'', icon:course?.icon||'📚' };
    }));
    enriched.sort((a,b)=>(lo[a.level]||0)-(lo[b.level]||0)||a.course_title.localeCompare(b.course_title));
    res.json({ success:true, data:enriched });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── QUESTIONS ─────────────────────────────────
app.get('/api/questions/:assessmentId', async (req, res) => {
  try {
    const database  = await getDB();
    const oid       = new ObjectId(req.params.assessmentId);
    const questions = await database.collection('questions').find({ assessment_id:oid }).toArray();
    res.json({ success:true, data:questions.map(q=>({
      question_id:q._id.toString(), assessment_id:q.assessment_id.toString(),
      question_text:q.question_text, option_a:q.option_a, option_b:q.option_b,
      option_c:q.option_c, option_d:q.option_d, correct_opt:q.correct_opt,
    }))});
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── RESULTS ───────────────────────────────────
app.post('/api/results', async (req, res) => {
  try {
    const { student_id, assessment_id, score } = req.body;
    if (!student_id||!assessment_id||score===undefined)
      return res.status(400).json({ success:false, error:'student_id, assessment_id, score required' });
    if (score<0||score>100) return res.status(400).json({ success:false, error:'Score must be 0–100' });
    const database      = await getDB();
    const studentOid    = new ObjectId(student_id);
    const assessmentOid = new ObjectId(assessment_id);
    const inserted = await database.collection('results').insertOne({
      student_id:studentOid, assessment_id:assessmentOid, score, attempted_at:new Date(),
    });
    const allResults = await database.collection('results').find({ student_id:studentOid }).toArray();
    const avgScore   = allResults.reduce((s,r)=>s+r.score,0)/allResults.length;
    const newLevel   = getRecommendedLevel(avgScore);
    await database.collection('students').updateOne({ _id:studentOid },{ $inc:{ xp:score }, $set:{ recommended_level:newLevel } });
    const profile = await buildStudentProgress(database, studentOid);
    res.json({ success:true, data:{ result_id:inserted.insertedId.toString(), student:profile, new_level:newLevel, learning_path:{ recommended_level:newLevel } } });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── RECOMMENDATIONS ───────────────────────────
app.get('/api/recommendations/:studentId', async (req, res) => {
  try {
    const database   = await getDB();
    const studentOid = new ObjectId(req.params.studentId);
    const allResults = await database.collection('results').find({ student_id:studentOid }).toArray();
    const avgScore   = allResults.length ? allResults.reduce((s,r)=>s+r.score,0)/allResults.length : null;
    const level      = getRecommendedLevel(avgScore);
    const attemptedIds    = allResults.map(r=>r.assessment_id);
    const attemptedAssess = await database.collection('assessments').find({ _id:{$in:attemptedIds} }).toArray();
    const attemptedCourses= new Set(attemptedAssess.map(a=>a.course_id.toString()));
    let courses = await database.collection('courses').find({ level }).limit(12).toArray();
    let recs = courses.filter(c=>!attemptedCourses.has(c._id.toString()));
    if (!recs.length) recs = courses;
    res.json({ success:true, data:{ level, courses:recs.slice(0,6).map(c=>({...c,course_id:c._id.toString()})), avg_score:avgScore??0 } });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── PROGRESS ──────────────────────────────────
app.get('/api/progress', async (req, res) => {
  try {
    const database    = await getDB();
    const rawStudents = await database.collection('students').find().toArray();
    const students    = await Promise.all(rawStudents.map(s=>buildStudentProgress(database,s._id)));
    students.sort((a,b)=>(b.avg_score||0)-(a.avg_score||0));
    const courses    = await database.collection('courses').find().toArray();
    const coursePerf = await Promise.all(courses.map(async c => {
      const assessments = await database.collection('assessments').find({ course_id:c._id }).toArray();
      const aIds = assessments.map(a=>a._id);
      const results = await database.collection('results').find({ assessment_id:{$in:aIds} }).toArray();
      const avg = results.length ? Math.round((results.reduce((s,r)=>s+r.score,0)/results.length)*10)/10 : 0;
      return { ...c, course_id:c._id.toString(), attempts:results.length, avg_score:avg };
    }));
    coursePerf.sort((a,b)=>(b.avg_score||0)-(a.avg_score||0));
    const weak = students.filter(s=>s.total_assessments>0&&s.avg_score<40);
    const distribution = { Basic:0, Intermediate:0, Advanced:0 };
    students.forEach(s=>{ if(s.recommended_level) distribution[s.recommended_level]++; });
    res.json({ success:true, data:{ students, courses:coursePerf, weak_students:weak, distribution } });
  } catch(err) { res.status(500).json({ success:false, error:err.message }); }
});

// ── START ─────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, async () => {
  console.log(`\n🚀 Adaptive Learning API  →  http://localhost:${PORT}`);
  console.log(`📁 Frontend               →  http://localhost:${PORT}/index.html`);
  console.log(`🍃 Database               →  MongoDB / ${DB_NAME}\n`);
  try { await getDB(); } catch(e) { console.error('⚠️  MongoDB connection failed:', e.message); }
});