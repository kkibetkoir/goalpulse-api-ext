//npm install @emailjs/nodejs

import emailjs from "@emailjs/nodejs";

//Declare global settings
emailjs.init({
  publicKey: "YOUR_PUBLIC_KEY",
  privateKey: "YOUR_PRIVATE_KEY", // optional, highly recommended for security reasons
  blockList: {
    list: ["foo@emailjs.com", "bar@emailjs.com"],
  },
  limitRate: {
    throttle: 10000, // 10s
  },
});

/*const templateParams = {
  name: 'James',
  notes: 'Check this out!',
};*/

export const sendMailTemplate = () => {
  emailjs
    .send("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", templateParams, {
      publicKey: "YOUR_PUBLIC_KEY",
      privateKey: "YOUR_PRIVATE_KEY", // optional, highly recommended for security reasons

      //optional params - Overwrite settings locally
      blockList: {
        watchVariable: "userEmail",
      },
      limitRate: {
        throttle: 0, // turn off the limit rate for these requests
      },
    })
    .then(
      (response) => {
        console.log("SUCCESS!", response.status, response.text);
      },
      (err) => {
        console.log("FAILED...", err);
      },
    );
};
