export const authValidation = {

  firstName: {
    required: "First name is required.",

    maxLength: {
      value: 100,
      message: "First name must not exceed 100 characters.",
    },

    validate: (value) =>
      value.trim().length > 0 ||
      "First name is required.",
  },


  lastName: {
    required: "Last name is required.",

    maxLength: {
      value: 100,
      message: "Last name must not exceed 100 characters.",
    },

    validate: (value) =>
      value.trim().length > 0 ||
      "Last name is required.",
  },


  email: {
    required: "Email is required.",

    maxLength: {
      value: 256,
      message: "Email must not exceed 256 characters.",
    },

    pattern: {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: "Enter a valid email address.",
    },
  },


  phoneNumber: {
    required: "Phone number is required.",

    maxLength: {
      value: 20,
      message: "Phone number must not exceed 20 characters.",
    },

    pattern: {
      value: /^(?:(?:\+234|234)[789]\d{9}|0[789]\d{9})$/,
      message: "Enter a valid Nigerian phone number.",
    },
  },


  loginPassword: {
    required: "Password is required.",

    maxLength: {
      value: 128,
      message: "Password must not exceed 128 characters.",
    },
  },


  registerPassword: {
    required: "Password is required.",

    minLength: {
      value: 8,
      message: "Password must be at least 8 characters.",
    },

    maxLength: {
      value: 128,
      message: "Password must not exceed 128 characters.",
    },

    pattern: {
      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,}$/,
      message:
        "Include uppercase, lowercase, number and special character.",
    },
  },

};