const fs = require('fs');

let locales = fs.readFileSync('data/locales.ts', 'utf8');

const additionalKeys = `    info_delivery_method: "Select the delivery method for outbound communications.",
    info_host: "The hostname or IP address of the server.",
    info_port: "The network port used for connection.",
    info_login_email: "The email address used to login/authenticate.",
    info_tenant_id: "The unique identifier for the tenant or directory.",
    info_client_id: "The unique identifier for the API/OAuth client.",
    info_client_secret: "The secret key for authenticating the client.",
    info_security_protocol: "The security protocol used (e.g., SSL, TLS).",
    info_emails_per_day: "The maximum number of emails allowed per day.",
    info_page_orientation: "The orientation of the printed page (Portrait or Landscape).",
    info_insert_name: "The name of the additional insert document.",
    info_quantity: "The number of copies or quantity to print.",
    info_reference_number: "A unique reference number for the print job.",
    info_address_line_1: "The primary address line for delivery.",
    info_address_line_2: "The secondary address line for delivery.",
`;

// Insert the new keys after info_email_gateway
locales = locales.replace('info_email_gateway: "The email address used as the gateway.",', 'info_email_gateway: "The email address used as the gateway.",\n' + additionalKeys);

fs.writeFileSync('data/locales.ts', locales, 'utf8');

let emailConf = fs.readFileSync('pages/settings/EmailConfiguration.tsx', 'utf8');
emailConf = emailConf.replace(/<label[^>]*>(.*?)<\/?InfoTooltip text=\{t\('info_default'\)\} \/><\/label>/g, (match, labelContent) => {
    let key = "info_default";
    if (labelContent.includes("t('delivery_method')")) key = "info_delivery_method";
    else if (labelContent.includes("Host")) key = "info_host";
    else if (labelContent.includes("Port")) key = "info_port";
    else if (labelContent.includes("Login email")) key = "info_login_email";
    else if (labelContent.includes("Tenant ID")) key = "info_tenant_id";
    else if (labelContent.includes("Client ID")) key = "info_client_id";
    else if (labelContent.includes("Client secret")) key = "info_client_secret";
    else if (labelContent.includes("Security protocol")) key = "info_security_protocol";
    else if (labelContent.includes("t('emails_per_day')")) key = "info_emails_per_day";
    else if (labelContent.includes("t('sender_email')")) key = "info_sender_email";

    return match.replace(`{t('info_default')}`, `{t('${key}')}`);
});
fs.writeFileSync('pages/settings/EmailConfiguration.tsx', emailConf, 'utf8');

let printConf = fs.readFileSync('pages/settings/PrintConfiguration.tsx', 'utf8');
printConf = printConf.replace(/<label[^>]*>(.*?)<\/?InfoTooltip text=\{t\('info_default'\)\} \/><\/label>/g, (match, labelContent) => {
    let key = "info_default";
    if (labelContent.includes("t('page_orientation')")) key = "info_page_orientation";
    else if (labelContent.includes("t('insert_name')")) key = "info_insert_name";
    else if (labelContent.includes("t('quantity')")) key = "info_quantity";
    else if (labelContent.includes("t('reference_number')")) key = "info_reference_number";
    else if (labelContent.includes("t('address_line_1')")) key = "info_address_line_1";
    else if (labelContent.includes("t('address_line_2')")) key = "info_address_line_2";
    else if (labelContent.includes("Print partner")) key = "info_print_partner";

    return match.replace(`{t('info_default')}`, `{t('${key}')}`);
});
fs.writeFileSync('pages/settings/PrintConfiguration.tsx', printConf, 'utf8');

console.log("Patched more tooltips");
