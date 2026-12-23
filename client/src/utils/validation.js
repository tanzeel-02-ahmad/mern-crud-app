export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/;

export const validateFields = (cleaned) => {
  const errors = {};

  if (!cleaned.name) {
    errors.name = "Name is required";
  } else if (cleaned.name.length > 100) {
    errors.name = "Name cannot exceed 100 characters";
  }

  if (!cleaned.username) {
    errors.username = "Username is required";
  } else if (cleaned.username.length > 40) {
    errors.username = "Username cannot exceed 40 characters";
  }

  if (!cleaned.email) {
    errors.email = "Email is required";
  } else if (cleaned.email.length > 120) {
    errors.email = "Email cannot exceed 120 characters";
  } else if (!EMAIL_REGEX.test(cleaned.email)) {
    errors.email = "Please provide a valid email address";
  }

  if (!cleaned.phone) {
    errors.phone = "Phone is required";
  } else if (cleaned.phone.length > 25) {
    errors.phone = "Phone cannot exceed 25 characters";
  } else if (!PHONE_REGEX.test(cleaned.phone)) {
    errors.phone = "Please provide a valid phone number";
  }

  return errors;
};

export const resolveDuplicateFieldFromMessage = (message = "") => {
  const lower = String(message).toLowerCase();
  if (lower.includes("email")) return "email";
  if (lower.includes("username")) return "username";
  return null;
};
