export function flattenInsuranceRecord(record) {
  const {
    policyNumber,
    name,
    age,
    insuranceType,
    plan,
    premium,
    coverage,
    startDate,
    endDate,
    claims = [],
  } = record;

  const claimText = claims.length > 0
    ? claims.map((c, i) => `Claim ${i + 1}: ID ${c.claimId}, Date ${c.date}, Amount ₹${c.amount}, Reason: ${c.reason}, Status: ${c.status}`).join("; ")
    : "No claim history";

  return `
    Policy Number: ${policyNumber}.
    Customer Name: ${name}, Age: ${age}.
    Insurance Type: ${insuranceType}.
    Plan: ${plan}.
    Premium: ₹${premium}, Coverage: ₹${coverage}.
    Policy Period: ${startDate} to ${endDate}.
    Claims: ${claimText}.
  `.trim();
}