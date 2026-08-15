import ExcelJS from "exceljs";

// Requirement #3: export data from MongoDB to an Excel file your father can
// open directly, without needing to touch the database.
export const buildLeadsExcel = async (leads) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Leads");

  sheet.columns = [
    { header: "Name", key: "name", width: 25 },
    { header: "Email", key: "email", width: 30 },
    { header: "Phone", key: "phone", width: 18 },
    { header: "Interested In", key: "interestedIn", width: 25 },
    { header: "Message", key: "message", width: 40 },
    { header: "Contacted", key: "contacted", width: 12 },
    { header: "Date", key: "createdAt", width: 20 },
  ];

  leads.forEach((lead) => {
    sheet.addRow({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      interestedIn: lead.interestedIn,
      message: lead.message,
      contacted: lead.contacted ? "Yes" : "No",
      createdAt: lead.createdAt.toISOString().split("T")[0],
    });
  });

  sheet.getRow(1).font = { bold: true };
  return workbook;
};

export const buildOrdersExcel = async (orders) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Orders");

  sheet.columns = [
    { header: "Order ID", key: "id", width: 26 },
    { header: "Customer", key: "customer", width: 25 },
    { header: "Items", key: "items", width: 45 },
    { header: "Total (INR)", key: "total", width: 15 },
    { header: "Payment", key: "payment", width: 14 },
    { header: "Status", key: "status", width: 14 },
    { header: "Date", key: "date", width: 20 },
  ];

  orders.forEach((order) => {
    sheet.addRow({
      id: order._id.toString(),
      customer: order.user?.name || order.user?.email || "N/A",
      items: order.items.map((i) => `${i.name} (${i.variantLabel}) x${i.quantity}`).join(", "),
      total: order.totalAmount,
      payment: order.paymentStatus,
      status: order.orderStatus,
      date: order.createdAt.toISOString().split("T")[0],
    });
  });

  sheet.getRow(1).font = { bold: true };
  return workbook;
};
