const fs = require('fs');
const path = require('path');

const dir = 'pages/settings';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx')).map(f => path.join(dir, f));

files.forEach(file => {
  let c = fs.readFileSync(file, 'utf8');

  const labelRegex = /<label[^>]*>(.*?)<\/?InfoTooltip text="([^"]+)" \/><\/label>/g;
  
  c = c.replace(labelRegex, (match, labelContent, tooltipText) => {
    let key = "info_default";
    if (labelContent.includes("t('legal_name')")) key = "info_legal_name";
    else if (labelContent.includes("t('enterprise_id')")) key = "info_enterprise_id";
    else if (labelContent.includes("t('default_language')")) key = "info_default_language";
    else if (labelContent.includes("t('sector')")) key = "info_sector";
    else if (labelContent.includes("t('iban')")) key = "info_iban";
    else if (labelContent.includes("t('iid_clearing')")) key = "info_iid_clearing";
    else if (labelContent.includes("t('currency')")) key = "info_currency";
    else if (labelContent.includes("AUTHORIZATION FILE")) key = "info_authorization_file";
    else if (labelContent.includes("t('display_name')")) key = "info_display_name";
    else if (labelContent.includes("t('email_address')")) key = "info_email_address";
    else if (labelContent.includes("t('website')")) key = "info_website";
    else if (labelContent.includes("t('phone_country_code')")) key = "info_phone_country_code";
    else if (labelContent.includes("t('phone_number')")) key = "info_phone_number";
    else if (labelContent.includes("t('street')") && !labelContent.includes("street_number")) key = "info_street";
    else if (labelContent.includes("t('street_number')")) key = "info_street_number";
    else if (labelContent.includes("t('postal_code')")) key = "info_postal_code";
    else if (labelContent.includes("t('city')")) key = "info_city";
    else if (labelContent.includes("t('country')")) key = "info_country";
    else if (labelContent.includes("Communication")) key = "info_communication";
    else if (labelContent.includes("Status")) key = "info_status";
    else if (labelContent.includes("Direction")) key = "info_direction";
    else if (labelContent.includes("Sender email")) key = "info_sender_email";
    else if (labelContent.includes("User name")) key = "info_user_name";
    else if (labelContent.includes("Password")) key = "info_password";
    else if (labelContent.includes("Public key")) key = "info_public_key";
    else if (labelContent.includes("API client ID")) key = "info_api_client_id";
    else if (labelContent.includes("Env servers")) key = "info_env_servers";
    else if (labelContent.includes("Project name")) key = "info_project_name";
    else if (labelContent.includes("send or receive")) key = "info_send_receive";
    else if (labelContent.includes("document type")) key = "info_document_type";
    else if (labelContent.includes("Select contact")) key = "info_select_contact";
    else if (labelContent.includes("Email gateway")) key = "info_email_gateway";

    return match.replace(`"${tooltipText}"`, `{t('${key}')}`);
  });
  
  // also catch cases where there's no label wrapping the tooltip directly, or handle any missed
  fs.writeFileSync(file, c, 'utf8');
});
console.log('tooltips patched');
