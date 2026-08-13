const express = require('express');
const { runQuery } = require('../db');
const queries = require('../queries/cypher');

const router = express.Router();

router.get('/skills', async (req, res, next) => {
  try {
    const records = await runQuery(queries.LIST_SKILLS);
    const skills = records.map((r) => ({
      name: r.get('name'),
      category: r.get('category')
    }));
    res.json({ skills });
  } catch (err) {
    next(err);
  }
});

router.get('/skills/:name/neighborhood', async (req, res, next) => {
  try {
    const records = await runQuery(queries.SKILL_NEIGHBORHOOD, {
      skillName: req.params.name
    });

    if (records.length === 0 || records[0].get('skill') === null) {
      return res.status(404).json({ error: `Skill "${req.params.name}" not found.` });
    }

    const r = records[0];
    res.json({
      skill: r.get('skill'),
      relatedSkills: r.get('relatedSkills').filter(Boolean),
      unlocksSkills: r.get('unlocksSkills').filter(Boolean),
      prerequisiteSkills: r.get('prerequisiteSkills').filter(Boolean),
      requiredByRoles: r.get('requiredByRoles').filter(Boolean),
      resources: r.get('resources').filter((res) => res && res.name)
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
