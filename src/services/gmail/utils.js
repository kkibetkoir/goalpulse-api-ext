export const validateSingleMail = (emailAddress) => {
  axios
    .get(`https://disify.com/api/email/${emailAddress}`)
    .then((data) => {
      /*{
            "format": true,
            "domain": "gmail.com",
            "disposable": false,
            "dns": true,
            "whitelist": true,
            "domain_info": {
                "tld": "com",
                "is_subdomain": false,
                "parent_domain": null
            },
            "mx_info": [
                "gmail-smtp-in.l.google.com",
                "alt1.gmail-smtp-in.l.google.com",
                "alt2.gmail-smtp-in.l.google.com",
                "alt3.gmail-smtp-in.l.google.com",
                "alt4.gmail-smtp-in.l.google.com"
            ],
            "role": false,
            "free": true,
            "confidence": 0
        }*/
      //or
      /*{
            "format": true,
            "domain": "example.com",
            "disposable": true,
            "dns": false,
            "whitelist": false,
            "domain_info": {
                "tld": "com",
                "is_subdomain": false,
                "parent_domain": null
            },
            "role": false,
            "free": false,
            "confidence": 100,
            "signals": [
                "blacklist_exact",
                "no_mx_records"
            ]
        }*/
    })
    .catch((error) => {});
};
