import { db } from '../config/db.js';

const parseId = (id) => Number.parseInt(id, 10);

export const getAllBps = (_req, res) => {
  try {
    const rows = db.prepare('SELECT id, value FROM bps_scales ORDER BY value DESC').all();
    res.json(rows);
  } catch (error) {
    res.status(500).json({ msg: 'Error fetching BPS values', error: error.message });
  }
};

export const createBps = (req, res) => {
  try {
    const value = Number.parseInt(req.body.value, 10);
    if (Number.isNaN(value)) {
      return res.status(400).json({ msg: 'BPS value must be a number' });
    }

    db.prepare('INSERT INTO bps_scales (value) VALUES (?)').run(value);
    return res.json({ msg: 'BPS created successfully' });
  } catch (error) {
    return res.status(500).json({ msg: 'Error creating BPS', error: error.message });
  }
};

export const updateBps = (req, res) => {
  try {
    const id = parseId(req.params.id);
    const value = Number.parseInt(req.body.value, 10);

    if (Number.isNaN(id) || Number.isNaN(value)) {
      return res.status(400).json({ msg: 'Invalid BPS id/value' });
    }

    const result = db.prepare('UPDATE bps_scales SET value = ? WHERE id = ?').run(value, id);
    if (result.changes === 0) {
      return res.status(404).json({ msg: 'BPS not found' });
    }

    return res.json({ msg: 'BPS updated successfully' });
  } catch (error) {
    return res.status(500).json({ msg: 'Error updating BPS', error: error.message });
  }
};

export const deleteBps = (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ msg: 'Invalid BPS id' });
    }

    const row = db.prepare('SELECT value FROM bps_scales WHERE id = ?').get(id);
    if (!row) {
      return res.status(404).json({ msg: 'BPS not found' });
    }

    const inUse = db.prepare('SELECT COUNT(*) as count FROM members WHERE BPS = ?').get(row.value);
    if (inUse.count > 0) {
      return res.status(400).json({ msg: 'Cannot delete BPS value that is used by members' });
    }

    db.prepare('DELETE FROM bps_scales WHERE id = ?').run(id);
    return res.json({ msg: 'BPS deleted successfully' });
  } catch (error) {
    return res.status(500).json({ msg: 'Error deleting BPS', error: error.message });
  }
};

export const getAllBranches = (_req, res) => {
  try {
    const rows = db.prepare('SELECT id, name FROM branches ORDER BY name ASC').all();
    res.json(rows);
  } catch (error) {
    res.status(500).json({ msg: 'Error fetching branches', error: error.message });
  }
};

export const createBranch = (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) {
      return res.status(400).json({ msg: 'Branch name is required' });
    }

    db.prepare('INSERT INTO branches (name) VALUES (?)').run(name);
    return res.json({ msg: 'Branch created successfully' });
  } catch (error) {
    return res.status(500).json({ msg: 'Error creating branch', error: error.message });
  }
};

export const updateBranch = (req, res) => {
  try {
    const id = parseId(req.params.id);
    const name = String(req.body.name || '').trim();

    if (Number.isNaN(id) || !name) {
      return res.status(400).json({ msg: 'Invalid branch id/name' });
    }

    const current = db.prepare('SELECT name FROM branches WHERE id = ?').get(id);
    if (!current) {
      return res.status(404).json({ msg: 'Branch not found' });
    }

    db.prepare('UPDATE branches SET name = ? WHERE id = ?').run(name, id);
    db.prepare('UPDATE members SET Branch = ? WHERE Branch = ?').run(name, current.name);

    return res.json({ msg: 'Branch updated successfully' });
  } catch (error) {
    return res.status(500).json({ msg: 'Error updating branch', error: error.message });
  }
};

export const deleteBranch = (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ msg: 'Invalid branch id' });
    }

    const row = db.prepare('SELECT name FROM branches WHERE id = ?').get(id);
    if (!row) {
      return res.status(404).json({ msg: 'Branch not found' });
    }

    const inUse = db.prepare('SELECT COUNT(*) as count FROM members WHERE Branch = ?').get(row.name);
    if (inUse.count > 0) {
      return res.status(400).json({ msg: 'Cannot delete branch that is used by members' });
    }

    db.prepare('DELETE FROM branches WHERE id = ?').run(id);
    return res.json({ msg: 'Branch deleted successfully' });
  } catch (error) {
    return res.status(500).json({ msg: 'Error deleting branch', error: error.message });
  }
};
