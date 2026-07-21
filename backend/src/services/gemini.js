const axios = require('axios');

const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

/**
 * Calls the Gemini 2.0 Flash API to analyze a customer issue
 * and returns a readable AI-generated response string.
 * Falls back to a keyword-based response if the API call fails.
 *
 * @param {string} issue - The customer's issue description
 * @returns {Promise<string>} Human-readable AI response
 */
async function getAIResponse(issue, context = '') {
  let prompt = `You are a professional customer support AI agent and Fraud Risk Analyst.
Analyze the following customer support issue and provide a structured response with exactly these 8 sections:

Category: [One of: Payment Issue, Delivery Issue, Account Issue, Technical Issue, General Support]
Priority: [One of: High, Medium, Low]
Sentiment: [One of: Frustrated, Neutral, Satisfied]
Fraud Risk: [One of: Low, Medium, High]
Fraud Reason: [A concise 1-sentence explanation of why this risk level was assigned. High Risk if customer threatens bad reviews/legal action for immediate refund, claims missing items aggressively, or shows policy exploitation. Low Risk if standard inquiry.]
Summary: [A concise 1-sentence summary of the customer's problem, maximum 15 words]
Action Items: [A list of exactly 2-3 checklist tasks for support agents to resolve this issue. Format exactly as "- [ ] Task description", e.g. "- [ ] Check payment status"]
Response: [A professional, empathetic, and actionable response to the customer. Keep it under 150 words. If matching store policy context is provided below, incorporate its details accurately to answer the customer.]`;

  if (context) {
    prompt += `\n\nMatching Store Policy Context:\n${context}`;
  }

  prompt += `\n\nCustomer Issue: ${issue}`;

  try {
    const { data } = await axios.post(
      `${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 512,
        },
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000,
      }
    );

    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (!text) throw new Error('Empty Gemini response');

    return text.trim();
  } catch (err) {
    console.error('Gemini API error:', err.message);
    return getFallbackResponse(issue);
  }
}

function getFallbackResponse(issue) {
  const lower = issue.toLowerCase();
  
  // Basic heuristic for fallback sentiment and fraud detection
  const isFrustrated = lower.includes('bad') || lower.includes('angry') || lower.includes('broken') || 
                       lower.includes('worst') || lower.includes('terrible') || lower.includes('waste') || 
                       lower.includes('refund now') || lower.includes('charge twice') || lower.includes('help me!');
  const isSatisfied = lower.includes('thank') || lower.includes('awesome') || lower.includes('great') || 
                      lower.includes('perfect') || lower.includes('solved');
  const sentiment = isFrustrated ? 'Frustrated' : isSatisfied ? 'Satisfied' : 'Neutral';

  const isHighFraud = lower.includes('refund now') || lower.includes('sue') || lower.includes('lawyer') || 
                      lower.includes('police') || lower.includes('bad review') || lower.includes('destroy') ||
                      lower.includes('scam') || lower.includes('fake');
  const fraudRisk = isHighFraud ? 'High' : 'Low';
  const fraudReason = isHighFraud 
    ? 'Coercive language or high-risk refund demands detected.' 
    : 'Standard customer inquiry with no policy abuse signals.';

  if (lower.includes('return') || lower.includes('policy') || lower.includes('exchange')) {
    return `Category: Payment Issue
Priority: Medium
Sentiment: ${sentiment}
Fraud Risk: ${fraudRisk}
Fraud Reason: ${fraudReason}
Summary: Customer inquiring about return or refund policy guidelines.
Action Items:
- [ ] Send return label instructions
- [ ] Verify purchase date is within 30 days
- [ ] Inspect item condition upon arrival
Response: Our store offers a 30-day return policy for all items. Products must be returned in their original packaging, unused, and with all tags intact. Refunds are processed back to the original payment method within 5-7 business days of receipt at our warehouse.`;
  }

  if (lower.includes('payment') || lower.includes('refund') || lower.includes('charge') || lower.includes('bill')) {
    return `Category: Payment Issue
Priority: High
Sentiment: ${sentiment}
Fraud Risk: ${fraudRisk}
Fraud Reason: ${fraudReason}
Summary: Customer requests review of payment transaction.
Action Items:
- [ ] Verify transaction in Stripe/payment gateway
- [ ] Confirm double-charge status
- [ ] Issue refund if appropriate
Response: We sincerely apologize for the inconvenience with your payment. Our finance team has been notified and will investigate this transaction immediately. You can expect a resolution or refund within 3-5 business days. We will send you a confirmation email once the issue is resolved.`;
  }

  if (lower.includes('delivery') || lower.includes('shipping') || lower.includes('tracking') || lower.includes('order')) {
    return `Category: Delivery Issue
Priority: Medium
Sentiment: ${sentiment}
Fraud Risk: ${fraudRisk}
Fraud Reason: ${fraudReason}
Summary: Customer requests tracking details and status update for package.
Action Items:
- [ ] Look up shipping courier status
- [ ] Send tracking link to customer
- [ ] Update parcel status in ledger
Response: We apologize for the delay with your order. Our logistics team has been alerted and is actively looking into your shipment. Please allow up to 24 hours for an update. You can track your order using the link in your confirmation email. We appreciate your patience.`;
  }

  if (lower.includes('login') || lower.includes('account') || lower.includes('password') || lower.includes('signin') || lower.includes('access')) {
    return `Category: Account Issue
Priority: Medium
Sentiment: ${sentiment}
Fraud Risk: ${fraudRisk}
Fraud Reason: ${fraudReason}
Summary: Customer reports account login / passcode reset issues.
Action Items:
- [ ] Check if user account is active/enabled
- [ ] Reset user security settings
- [ ] Send manual password reset link
Response: We're sorry to hear you're having trouble accessing your account. Please try the "Forgot Password" option on the login page. If that doesn't resolve the issue, please reply with your registered email address and our account security team will assist you promptly.`;
  }

  if (lower.includes('bug') || lower.includes('error') || lower.includes('crash') || lower.includes('not working') || lower.includes('broken')) {
    return `Category: Technical Issue
Priority: High
Sentiment: ${sentiment}
Fraud Risk: ${fraudRisk}
Fraud Reason: ${fraudReason}
Summary: Customer encountered a technical issue / software crash.
Action Items:
- [ ] Replicate error locally
- [ ] Check server error logs
- [ ] Escalate bug report to developers
Response: Thank you for reporting this technical issue. Our engineering team has been notified and will investigate the problem immediately. As a workaround, please try clearing your browser cache and cookies, then attempt again. We will update you with a fix within 24 hours.`;
  }

  return `Category: General Support
Priority: Low
Sentiment: ${sentiment}
Fraud Risk: ${fraudRisk}
Fraud Reason: ${fraudReason}
Summary: Customer submitted general support request.
Action Items:
- [ ] Read inquiry description details
- [ ] Formulate standard support answer
- [ ] Reply to customer email
Response: Thank you for reaching out to SmartSupport. We have received your request and a dedicated support agent will review your case shortly. Our typical response time is within 24 business hours. We appreciate your patience and will do everything we can to help you.`;
}

module.exports = { getAIResponse };
