import { db } from '../config/db.js';

const parseChildrenIds = (value) => {
    if (!value) return [];
    if (Array.isArray(value)) return value.map(String);
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
        return [];
    }
};

const normalizeMember = (member) => ({
    ...member,
    id: String(member.id),
    parentId: member.parentId ? String(member.parentId) : null,
    childrenIds: parseChildrenIds(member.childrenIds)
});

const getChildrenIdsForParent = (parentId) => {
    const row = db.prepare('SELECT childrenIds FROM members WHERE id = ?').get(parentId);
    return parseChildrenIds(row?.childrenIds);
};

const setChildrenIdsForParent = (parentId, ids) => {
    db.prepare('UPDATE members SET childrenIds = ? WHERE id = ?').run(JSON.stringify(ids), String(parentId));
};

const addChildToParent = (parentId, childId) => {
    if (!parentId) return;
    const children = getChildrenIdsForParent(parentId);
    const childIdStr = String(childId);
    if (!children.includes(childIdStr)) {
        children.push(childIdStr);
        setChildrenIdsForParent(parentId, children);
    }
};

const removeChildFromParent = (parentId, childId) => {
    if (!parentId) return;
    const childIdStr = String(childId);
    const children = getChildrenIdsForParent(parentId).filter((id) => id !== childIdStr);
    setChildrenIdsForParent(parentId, children);
};

const getLastId = () => {
    const row = db.prepare('SELECT MAX(CAST(id AS INTEGER)) AS lastId FROM members').get();
    return row?.lastId || 0;
};

const getAllMembers = (req, res) => {
    try {
        const result = db
            .prepare('SELECT * FROM members ORDER BY CAST(id AS INTEGER), id')
            .all();
        res.json(result.map(normalizeMember));
    } catch (error) {
        res.status(500).json({ msg: 'Error fetching members', error: error.message });
    }
};

const addMember = (req, res) => {
    try {
        const lastId = getLastId();
        const newId = String(lastId + 1);
        const { BPS, memberName, designation, Branch, email, contactNumber, parentId, imageLink } = req.body;
        const uploadedImage = req.file ? `/uploads/${req.file.filename}` : null;

        db.prepare(
            `INSERT INTO members (id, BPS, memberName, designation, Branch, email, contactNumber, parentId, childrenIds, imageLink)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
            newId,
            BPS ?? null,
            memberName,
            designation || null,
            Branch || null,
            email || null,
            contactNumber || null,
            parentId || null,
            JSON.stringify([]),
            uploadedImage || imageLink || null
        );

        if (BPS !== undefined && BPS !== null && String(BPS).trim() !== '') {
            db.prepare('INSERT OR IGNORE INTO bps_scales (value) VALUES (?)').run(Number.parseInt(BPS, 10));
        }

        if (Branch && String(Branch).trim() !== '') {
            db.prepare('INSERT OR IGNORE INTO branches (name) VALUES (?)').run(String(Branch).trim());
        }

        if (parentId) {
            addChildToParent(parentId, newId);
        }

        res.json({ msg: 'Member added successfully', id: newId });
    } catch (error) {
        res.status(500).json({ msg: 'Error creating member', error: error.message });
    }
};

const updateMember = (req, res) => {
    try {
        const { id } = req.params;
        const { BPS, memberName, designation, Branch, email, contactNumber, parentId, imageLink } = req.body;
        const uploadedImage = req.file ? `/uploads/${req.file.filename}` : null;

        const existing = db.prepare('SELECT parentId FROM members WHERE id = ?').get(id);
        if (!existing) {
            return res.status(404).json({ msg: 'Member not found' });
        }

        const currentParentId = existing.parentId ? String(existing.parentId) : null;
        const newParentId = parentId ? String(parentId) : null;

        if (currentParentId !== newParentId) {
            if (currentParentId) removeChildFromParent(currentParentId, id);
            if (newParentId) addChildToParent(newParentId, id);
        }

        db.prepare(
            `UPDATE members
             SET BPS = ?, memberName = ?, designation = ?, Branch = ?, email = ?, contactNumber = ?, parentId = ?, imageLink = ?
             WHERE id = ?`
        ).run(
            BPS ?? null,
            memberName,
            designation || null,
            Branch || null,
            email || null,
            contactNumber || null,
            newParentId,
            uploadedImage || imageLink || null,
            id
        );

        if (BPS !== undefined && BPS !== null && String(BPS).trim() !== '') {
            db.prepare('INSERT OR IGNORE INTO bps_scales (value) VALUES (?)').run(Number.parseInt(BPS, 10));
        }

        if (Branch && String(Branch).trim() !== '') {
            db.prepare('INSERT OR IGNORE INTO branches (name) VALUES (?)').run(String(Branch).trim());
        }

        res.json({ msg: 'Member updated successfully' });
    } catch (error) {
        res.status(500).json({ msg: 'Error updating member', error: error.message });
    }
};

const deleteMember = (req, res) => {
    try {
        const { id } = req.params;

        const existing = db.prepare('SELECT parentId, childrenIds FROM members WHERE id = ?').get(id);
        if (!existing) {
            return res.status(404).json({ msg: 'Member not found' });
        }

        const children = parseChildrenIds(existing.childrenIds);
        if (children.length > 0) {
            return res.status(400).json({ msg: 'This member has children and cannot be deleted.' });
        }

        const parentId = existing.parentId ? String(existing.parentId) : null;
        if (parentId) {
            removeChildFromParent(parentId, id);
        }

        db.prepare('DELETE FROM members WHERE id = ?').run(id);
        res.json({ msg: 'Member deleted successfully' });
    } catch (error) {
        res.status(500).json({ msg: 'Error deleting member', error: error.message });
    }
};

export { getAllMembers, addMember, updateMember, deleteMember };
