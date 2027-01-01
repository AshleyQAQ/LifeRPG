// Keep released versions intact. Extend the schema through a new version instead
// of renaming or deleting a user's database.
export const DATABASE_SCHEMA_VERSION = 2;

export const schemaV1 = {
  profiles: "id, nickname, createdAt",
  goals: "id, profileId, status, isMain, createdAt",
  skills: "id, profileId, goalId, parentSkillId, status, level, [profileId+status]",
  tasks: "id, profileId, goalId, skillId, status, createdAt, [profileId+status]",
  xpEvents: "id, profileId, source, createdAt",
  settings: "key",
};

export const schemaV2 = {
  ...schemaV1,
  goals: "id, profileId, status, createdAt, [profileId+status]",
  skills: `${schemaV1.skills}, [profileId+order]`,
  tasks: `${schemaV1.tasks}, dueDate, [goalId+status]`,
  xpEvents: `${schemaV1.xpEvents}, sourceId, [profileId+createdAt]`,
  // Internal migration receipts survive user-data resets, and are not exported.
  metadata: "key",
};
