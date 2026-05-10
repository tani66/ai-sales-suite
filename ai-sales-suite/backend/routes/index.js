const router = require('express').Router();
const auth = require('../middleware/auth.middleware');

const authCtl = require('../controllers/auth.controller');
const leadsCtl = require('../controllers/leads.controller');
const projectsCtl = require('../controllers/projects.controller');
const analyserCtl = require('../controllers/analyser.controller');
const dashboardCtl = require('../controllers/dashboard.controller');

// Auth
router.post('/auth/register', authCtl.register);
router.post('/auth/login', authCtl.login);
router.get('/auth/me', auth, authCtl.me);

// Dashboard
router.get('/dashboard/stats', auth, dashboardCtl.stats);

// Leads
router.post('/leads/discover', auth, leadsCtl.discover);
router.get('/leads', auth, leadsCtl.list);
router.post('/leads', auth, leadsCtl.create);
router.get('/leads/:id', auth, leadsCtl.getOne);
router.patch('/leads/:id', auth, leadsCtl.update);
router.delete('/leads/:id', auth, leadsCtl.remove);

// Projects
router.get('/projects', auth, projectsCtl.list);
router.get('/projects/:id', auth, projectsCtl.getOne);
router.post('/projects', auth, projectsCtl.create);
router.patch('/projects/:id', auth, projectsCtl.update);
router.delete('/projects/:id', auth, projectsCtl.remove);
router.post('/projects/:id/tasks', auth, projectsCtl.addTask);
router.patch('/projects/:id/tasks/:taskId/toggle', auth, projectsCtl.toggleTask);
router.delete('/projects/:id/tasks/:taskId', auth, projectsCtl.deleteTask);
router.post('/projects/:id/meetings', auth, projectsCtl.addMeeting);
router.delete('/projects/:id/meetings/:meetingId', auth, projectsCtl.deleteMeeting);

// Analyser (file upload)
router.post('/analyser/upload', auth, analyserCtl.upload, analyserCtl.analyse);

module.exports = router;
