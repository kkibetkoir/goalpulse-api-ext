const { listCustomers } = require("./customerService");
const { listTodayTips } = require("./tipsService");

const fetchTodayTips = async () => {
  try {
    const list = await listTodayTips({ premium: true, limit: 5 });
    return { data: list, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
};

const fetchPremiumUsers = async () => {
  try {
    const list = await listCustomers({ premium: true, limit: 5 });
    return { data: list, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
};

// Usage
const { data, error } = await fetchTips();

if (error) {
  console.error("Something went wrong:", error);
} else {
  console.log("Tips:", data);
}
