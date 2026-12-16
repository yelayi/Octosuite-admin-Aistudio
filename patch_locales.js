const fs = require('fs');

let c = fs.readFileSync('data/locales.ts', 'utf8');

const oldBlock = `    // --- Tooltip Information ---
    info_default: "Additional information about this configuration field.",
    info_legal_name: "The official registered name of the company.",
    info_enterprise_id: "The unique identifier for the enterprise (e.g., CHE-123.456.789).",
    info_default_language: "The primary language used for communications on this channel.",
    info_sector: "The primary business sector or industry of the company.",
    info_iban: "The International Bank Account Number for financial transactions.",
    info_iid_clearing: "The Institutional Identification (IID) or clearing number.",
    info_currency: "The standard currency used for billing and transactions.",
    info_authorization_file: "Upload the signed authorization document required for eBill setup.",
    info_display_name: "The name that will be displayed to customers.",
    info_email_address: "The primary contact email address.",
    info_website: "The website URL associated with this company or channel.",
    info_phone_country_code: "The country code for the phone number (e.g., +41).",
    info_phone_number: "The primary contact phone number.",
    info_street: "The street name for the physical address.",
    info_street_number: "The street or building number.",
    info_postal_code: "The postal or ZIP code.",
    info_city: "The city or municipality.",
    info_country: "The country of the physical address.",
    info_communication: "The communication method or protocol used.",
    info_status: "The current operational status.",
    info_direction: "The direction of the data flow (e.g., INBOUND, OUTBOUND).",
    info_sender_email: "The email address from which messages will be sent.",
    info_user_name: "The username required for authentication.",
    info_password: "The password required to authenticate with the SFTP server.",
    info_public_key: "The public key used for secure SSH/SFTP connection.",
    info_api_client_id: "The unique identifier for the API client.",
    info_env_servers: "The environment servers configuration.",
    info_project_name: "The name of the project associated with this configuration.",
    info_send_receive: "Specify whether you want to send or receive documents.",
    info_document_type: "The type of EDI document (e.g., INVOICE, ORDER).",
    info_select_contact: "The contact person or group for this configuration.",
    info_email_gateway: "The email address used as the gateway.",
    info_delivery_method: "Select the delivery method for outbound communications.",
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

    info_print_partner: "Select the external print partner for document processing.",`;

const newBlock = `    // --- General Tooltip Information ---
    info_default: "Additional information about this configuration field.",
    info_communication: "The communication method or protocol used.",
    info_status: "The current operational status.",
    info_direction: "The direction of the data flow (e.g., INBOUND, OUTBOUND).",
    info_project_name: "The name of the project associated with this configuration.",

    // --- eBill Configuration Tooltips ---
    info_legal_name: "The official registered name of the company.",
    info_enterprise_id: "The unique identifier for the enterprise (e.g., CHE-123.456.789).",
    info_default_language: "The primary language used for communications on this channel.",
    info_sector: "The primary business sector or industry of the company.",
    info_iban: "The International Bank Account Number for financial transactions.",
    info_iid_clearing: "The Institutional Identification (IID) or clearing number.",
    info_currency: "The standard currency used for billing and transactions.",
    info_authorization_file: "Upload the signed authorization document required for eBill setup.",
    info_display_name: "The name that will be displayed to customers.",
    info_email_address: "The primary contact email address.",
    info_website: "The website URL associated with this company or channel.",
    info_phone_country_code: "The country code for the phone number (e.g., +41).",
    info_phone_number: "The primary contact phone number.",
    info_street: "The street name for the physical address.",
    info_street_number: "The street or building number.",
    info_postal_code: "The postal or ZIP code.",
    info_city: "The city or municipality.",
    info_country: "The country of the physical address.",

    // --- SFTP Configuration Tooltips ---
    info_user_name: "The username required for authentication.",
    info_password: "The password required to authenticate with the SFTP server.",
    info_public_key: "The public key used for secure SSH/SFTP connection.",

    // --- API Configuration Tooltips ---
    info_api_client_id: "The unique identifier for the API client.",
    info_env_servers: "The environment servers configuration.",

    // --- EDI Configuration Tooltips ---
    info_send_receive: "Specify whether you want to send or receive documents.",
    info_document_type: "The type of EDI document (e.g., INVOICE, ORDER).",
    info_select_contact: "The contact person or group for this configuration.",
    info_email_gateway: "The email address used as the gateway.",

    // --- Email Configuration Tooltips ---
    info_sender_email: "The email address from which messages will be sent.",
    info_delivery_method: "Select the delivery method for outbound communications.",
    info_host: "The hostname or IP address of the server.",
    info_port: "The network port used for connection.",
    info_login_email: "The email address used to login/authenticate.",
    info_tenant_id: "The unique identifier for the tenant or directory.",
    info_client_id: "The unique identifier for the API/OAuth client.",
    info_client_secret: "The secret key for authenticating the client.",
    info_security_protocol: "The security protocol used (e.g., SSL, TLS).",
    info_emails_per_day: "The maximum number of emails allowed per day.",

    // --- Print Configuration Tooltips ---
    info_page_orientation: "The orientation of the printed page (Portrait or Landscape).",
    info_insert_name: "The name of the additional insert document.",
    info_quantity: "The number of copies or quantity to print.",
    info_reference_number: "A unique reference number for the print job.",
    info_address_line_1: "The primary address line for delivery.",
    info_address_line_2: "The secondary address line for delivery.",
    info_print_partner: "Select the external print partner for document processing.",`;

c = c.replace(oldBlock, newBlock);
fs.writeFileSync('data/locales.ts', c, 'utf8');
console.log('Categories created successfully');
