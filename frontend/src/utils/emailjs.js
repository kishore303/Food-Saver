import emailjs from '@emailjs/browser';

const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

/**
 * Send an email notification using EmailJS
 * @param {Object} templateParams - Variables mapped in your EmailJS template
 * @returns Promise
 */
export const sendEmailNotification = (templateParams) => {
  if (!serviceId || !templateId || !publicKey) {
    console.warn('EmailJS environment variables are missing. Email not sent.');
    return Promise.resolve();
  }

  return emailjs.send(serviceId, templateId, templateParams, publicKey)
    .then((result) => {
      console.log('EmailJS Response:', result.text);
      return result;
    })
    .catch((error) => {
      console.error('EmailJS Error:', error.text || error);
      throw error;
    });
};
