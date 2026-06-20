import Query from "../model/query.model.js";

/**
 * Save query history
 */
export async function saveQueryHistory({
  query,
  answer,
  sources,
  userId,
  userName,
}) {
  const historyRecord = await Query.create({
    query,
    answer,
    sources,
    userId,
    userName,
  });

  console.log(`📊 DB WRITE: Query history item committed to MongoDB for user [${userName || userId}] (ID: ${historyRecord._id})`);
  return historyRecord;
}

/**
 * Get all history for a user
 */
export async function getUserQueryHistory(userId) {
  const historyLog = await Query.find({ userId })
    .sort({ createdAt: -1 })
    .lean();

  console.log(`📂 DB READ: Fetched ${historyLog.length} historical logs for user ID [${userId}]`);
  return historyLog;
}

/**
 * Delete a history record
 */
export async function deleteQueryHistory(historyId, userId) {
  const result = await Query.deleteOne({
    _id: historyId,
    userId,
  });

  if (result.deletedCount > 0) {
    console.log(`❌ DB DELETE: Successfully removed history record [${historyId}] for user [${userId}]`);
  } else {
    console.log(`⚠️ DB DELETE WARN: No record matched criteria for deletion (Record: [${historyId}], User: [${userId}])`);
  }

  return result;
}