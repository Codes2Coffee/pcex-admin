export const formValidator = {
    step1: {
      sender: {
        first_name: { required: true },
        email: { required: true },
        last_name: { required: true },
        middle_name: { required: false },
        phone: { required: true },
      },
      senderAddress: {
        addressLine: { required: true },
        barangay: { required: true },
        city: { required: true },
        postalCode: { required: true },
        province: { required: true },
        region: { required: true },
      },
    },
    step2: {
      receiver: {
        first_name: { required: true },
        email: { required: true },
        last_name: { required: true },
        middle_name: { required: false },
        phone: { required: true },
      },
      receiverAddress: {
        addressLine: { required: true },
        barangay: { required: true },
        city: { required: true },
        postalCode: { required: true },
        province: { required: true },
        region: { required: true },
        note: {required: false},
      },
    },
    step3: {
      custom_package_size: {
        height: { required: true },
        length: { required: true },
        width: { required: true },
      },
      delivery_type: { required: true },
      destinationHub: { required: true },
      item: {
        description: { required: true },
        value: { required: true },
      },
      nextHub: { required: true },
      originHub: { required: true },
      package: {
        type: { required: true },
        weight: { required: true },
      },
      payment: {
        account_name: { required: true },
        account_number: { required: true },
        amount: { required: true },
        bank: { required: true },
        type: { required: true },
      },
    },
  };
  
  export function validateFormData(formData:any, validator:any) {
      const errors:any = {};
      let hasError = false;
    
      const checkFields = (data:any, rules:any, path = "") => {
        Object.keys(rules).forEach((key) => {
          const fieldPath = path ? `${path}.${key}` : key;
    
          if (typeof rules[key] === "object" && !rules[key].required) {
            return; // Skip validation for non-required fields
          }
    
          if (typeof rules[key] === "object" && !Array.isArray(rules[key])) {
            if (!data || typeof data[key] !== "object") {
              errors[fieldPath] = true;
              hasError = true;
              return;
            }
            checkFields(data[key], rules[key], fieldPath);
          } else {
            if (rules[key].required && (!data || data[key] === "" || data[key] === 0)) {
              errors[fieldPath] = true;
              hasError = true;
            }
          }
        });
      };
    
      checkFields(formData, validator);
      return { errors, hasError };
    }