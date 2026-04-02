import FinancialRecord from "../models/FinancialRecord.js";
import { asyncHandler, httpError } from "../utils/common.js";

function parseDateRange(startDate, endDate) {
  if (!startDate && !endDate) {
    return {};
  }

  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;

  if (start && Number.isNaN(start.getTime())) {
    throw httpError(400, "startDate must be a valid date");
  }

  if (end && Number.isNaN(end.getTime())) {
    throw httpError(400, "endDate must be a valid date");
  }

  if (start && end && start > end) {
    throw httpError(400, "startDate cannot be after endDate");
  }

  const dateFilter = {};

  if (start) {
    dateFilter.$gte = start;
  }

  if (end) {
    dateFilter.$lte = end;
  }

  return { date: dateFilter };
}

export const getDashboardOverview = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const matchStage = parseDateRange(startDate, endDate);

  const [summary] = await FinancialRecord.aggregate([
    { $match: matchStage },
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalIncome: {
                $sum: {
                  $cond: [{ $eq: ["$type", "income"] }, "$amount", 0]
                }
              },
              totalExpenses: {
                $sum: {
                  $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0]
                }
              },
              recordCount: { $sum: 1 }
            }
          }
        ],
        categoryTotals: [
          {
            $group: {
              _id: "$category",
              totalIncome: {
                $sum: {
                  $cond: [{ $eq: ["$type", "income"] }, "$amount", 0]
                }
              },
              totalExpenses: {
                $sum: {
                  $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0]
                }
              },
              transactionCount: { $sum: 1 }
            }
          },
          {
            $addFields: {
              net: { $subtract: ["$totalIncome", "$totalExpenses"] }
            }
          },
          {
            $project: {
              _id: 0,
              category: "$_id",
              totalIncome: 1,
              totalExpenses: 1,
              net: 1,
              transactionCount: 1
            }
          },
          { $sort: { transactionCount: -1, category: 1 } }
        ],
        recentActivity: [
          { $sort: { date: -1, createdAt: -1 } },
          { $limit: 5 },
          {
            $project: {
              _id: 1,
              amount: 1,
              type: 1,
              category: 1,
              date: 1,
              notes: 1
            }
          }
        ],
        monthlyTrends: [
          {
            $group: {
              _id: {
                year: { $year: "$date" },
                month: { $month: "$date" }
              },
              income: {
                $sum: {
                  $cond: [{ $eq: ["$type", "income"] }, "$amount", 0]
                }
              },
              expenses: {
                $sum: {
                  $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0]
                }
              }
            }
          },
          {
            $addFields: {
              net: { $subtract: ["$income", "$expenses"] }
            }
          },
          {
            $project: {
              _id: 0,
              year: "$_id.year",
              month: "$_id.month",
              income: 1,
              expenses: 1,
              net: 1
            }
          },
          { $sort: { year: 1, month: 1 } }
        ]
      }
    }
  ]);

  const totals = summary && summary.totals && summary.totals[0]
    ? summary.totals[0]
    : {
        totalIncome: 0,
        totalExpenses: 0,
        recordCount: 0
      };

  res.json({
    data: {
      totalIncome: totals.totalIncome,
      totalExpenses: totals.totalExpenses,
      netBalance: totals.totalIncome - totals.totalExpenses,
      recordCount: totals.recordCount,
      categoryTotals: summary && summary.categoryTotals ? summary.categoryTotals : [],
      recentActivity: summary && summary.recentActivity ? summary.recentActivity : [],
      monthlyTrends: summary && summary.monthlyTrends ? summary.monthlyTrends : []
    }
  });
});
