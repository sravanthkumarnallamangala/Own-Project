import { Router } from 'express';
import multer from 'multer';
import Project from '../models/Project.js';
import { sanitize } from '../utils/sanitize.js';

const router = Router();
const upload = multer({ dest: 'uploads/' });

// GET /api/projects - list projects
router.get('/', async (req, res, next) => {
  try {
    const projects = await Project.find({ authorUid: req.user.uid }).sort({ updatedAt: -1 }).lean();
    res.json(projects.map(p => ({ ...p, id: p._id })));
  } catch (err) {
    next(err);
  }
});

// POST /api/projects - create project
router.post('/', async (req, res, next) => {
  try {
    const { name, problemStatement, description, deadline, languages = [] } = req.body;
    const project = new Project({
      name: sanitize(name).slice(0, 100),
      problemStatement: sanitize(problemStatement).slice(0, 2000),
      description: sanitize(description).slice(0, 5000),
      deadline: deadline || null,
      languages: languages.filter(l => typeof l === 'string').map(l => sanitize(l).slice(0, 20)),
      authorUid: req.user.uid,
      authorEmail: req.user.email,
    });
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/projects/:id - update
router.patch('/:id', async (req, res, next) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, authorUid: req.user.uid });
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    
    const updates = req.body;
    Object.assign(project, {
      name: sanitize(updates.name || project.name).slice(0, 100),
      problemStatement: sanitize(updates.problemStatement || project.problemStatement).slice(0, 2000),
      description: sanitize(updates.description || project.description).slice(0, 5000),
      deadline: updates.deadline || project.deadline,
      languages: (updates.languages || project.languages).filter(l => typeof l === 'string').map(l => sanitize(l).slice(0, 20)),
      status: updates.status || project.status,
    });
    await project.save();
    res.json(project);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/projects/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, authorUid: req.user.uid });
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    res.json({ message: 'Project deleted.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/upload - file upload
router.post('/:id/upload', upload.array('files'), async (req, res, next) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, authorUid: req.user.uid });
    if (!project) return res.status(404).json({ error: 'Project not found.' });

    const files = req.files.map(file => ({
      name: file.originalname,
      path: file.path,
      size: file.size,
      mimeType: file.mimetype,
    }));

    project.files.push(...files);
    await project.save();

    res.json({ files, message: 'Files uploaded successfully.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/:id/download/:fileId - download file
router.get('/:id/download/:fileId', async (req, res, next) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, authorUid: req.user.uid });
    if (!project) return res.status(404).json({ error: 'Project not found.' });

    const file = project.files.id(req.params.fileId);
    if (!file) return res.status(404).json({ error: 'File not found.' });

    res.download(file.path, file.name, err => {
      if (err) next(err);
    });
  } catch (err) {
    next(err);
  }
});

export default router;

