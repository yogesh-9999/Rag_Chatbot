import {
  getUserQueryHistory,
  deleteQueryHistory,
} from "../services/query.service.js";

export async function getHistory(
  req,
  res
) {
  try {
    const userId = req.user.id;

    const history =
      await getUserQueryHistory(userId);

    return res.status(200).json({
      count: history.length,
      history,
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message,
    });
  }
}

export async function deleteHistory(
  req,
  res
) {
  try {
    const { historyId } = req.params;

    const result =
      await deleteQueryHistory(
        historyId,
        req.user.id
      );

    if (!result.deletedCount) {
      return res.status(404).json({
        message:
          "History record not found",
      });
    }

    return res.status(200).json({
      message:
        "History deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message,
    });
  }
}