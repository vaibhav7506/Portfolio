export const CONTACT_EMAIL = "vs7977722@gmail.com";
export const EMAIL_GREETING =
  "Hi Vaibhav, I came across your portfolio and would like to discuss an opportunity.";

const composeQuery = `subject=${encodeURIComponent("Opportunity via Portfolio")}&body=${encodeURIComponent(EMAIL_GREETING)}`;

export const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(CONTACT_EMAIL)}&${composeQuery}`;
export const MAILTO_URL = `mailto:${CONTACT_EMAIL}?${composeQuery}`;
