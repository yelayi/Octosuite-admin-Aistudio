const fs = require('fs');
const path = require('path');

const dir = 'pages/settings';
const files = [
  'ApiInboundConfiguration.tsx',
  'EmailInboundConfiguration.tsx',
  'SftpConfiguration.tsx',
  'EBillConfiguration.tsx',
  'EdiConfiguration.tsx',
  'EmailConfiguration.tsx',
  'PrintConfiguration.tsx'
];

// We will map field names (roughly based on content) to tooltip texts.
const tooltipMap = {
  'Endpoint URL': 'The specific API endpoint URL where incoming requests will be received.',
  'Authentication Type': 'The method used to authenticate incoming API requests (e.g. Basic, Bearer Token, API Key).',
  'API Key': 'The secret key required to access the API.',
  'Header Name': 'The custom HTTP header used to pass authentication credentials.',
  'Maximum File Size': 'The upper limit for the size of files that can be processed.',
  'Allowed IP Addresses': 'A list of whitelisted IP addresses that are permitted to access this API.',
  'Response Format': 'The data format the API will use to respond (e.g. JSON, XML).',
  'Webhook URL (Optional)': 'An optional URL where the system will send asynchronous notifications or callbacks.',
  'Display Name': 'This name will be visible to end-customers in their eBill portal.',
  'Email Address': 'The contact or sender email address for this channel.',
  'Website': 'The website URL associated with this company or channel.',
  'Reply-To Address': 'The email address where recipients can send replies.',
  'Sender Name': 'The name that will appear as the sender in the recipients inbox.',
  'Email Subject (Default)': 'The default subject line for outgoing emails.',
  'Email Body (Default)': 'The default message content for outgoing emails.',
  'Language': 'The primary language used for communications on this channel.',
  'SFTP Host': 'The hostname or IP address of the SFTP server.',
  'SFTP Port': 'The port number used for the SFTP connection (typically 22).',
  'Username': 'The username required to authenticate with the SFTP server.',
  'Password': 'The password required to authenticate with the SFTP server.',
  'Upload Directory': 'The specific folder path where files will be uploaded.',
  'Download Directory': 'The specific folder path where files will be downloaded from.',
  'Polling Interval (Minutes)': 'How frequently the system should check for new files in the directory.',
  'Sender ID': 'The unique identifier for the sender in EDI communications.',
  'Receiver ID': 'The unique identifier for the receiver in EDI communications.',
  'Network': 'The specific EDI network or VAN used for routing.',
  'AS2 ID': 'The unique AS2 identifier for secure data transmission over the Internet.',
  'AS2 URL': 'The destination URL for AS2 transmissions.',
  'Certificate (Public Key)': 'The public key certificate used to encrypt and verify AS2 messages.',
  'Company Logo': 'The logo image that will be displayed on printed documents or in the eBill portal.',
  'Print Quality': 'The resolution and quality settings for physical printing.',
  'Paper Size': 'The physical dimensions of the paper (e.g., A4, Letter).',
  'Color Mode': 'Whether the documents should be printed in color or black and white.',
  'Delivery Method': 'The postal service or delivery option for physical documents.',
  'Email IMAP Host': 'The hostname for the incoming email server using IMAP.',
  'Email IMAP Port': 'The port number for the incoming IMAP connection (typically 993).',
  'Email Address (Inbox)': 'The specific inbox email address the system will monitor.',
  'Email Password': 'The password for accessing the monitored inbox.',
  'Monitored Folder': 'The specific email folder to check for new messages (e.g., INBOX).',
  'Processed Folder (Move to)': 'The folder where emails will be moved after successful processing.',
  'Error Folder (Move to)': 'The folder where emails will be moved if processing fails.'
};

function getTooltip(labelContent) {
  let matchedKey = Object.keys(tooltipMap).find(k => labelContent.toLowerCase().includes(k.toLowerCase()));
  if (matchedKey) return tooltipMap[matchedKey];
  return 'Additional information about this configuration field.';
}

files.forEach(file => {
  const filePath = path.join(dir, file);
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Ensure InfoTooltip is imported from components/UI
  if (!content.includes('InfoTooltip')) {
    content = content.replace(/import \{.*?\} from '..\/..\/components\/UI';/, match => {
      if (!match.includes('InfoTooltip')) {
        return match.replace('}', ', InfoTooltip }');
      }
      return match;
    });
    
    // Fallback if not found
    if (!content.includes('InfoTooltip')) {
      content = content.replace(/(import React.*?;\n)/, "$1import { InfoTooltip } from '../../components/UI';\n");
    }
  }

  // Find all <label> tags with text and add the tooltip.
  // Note: Some labels have `{t('...')}`.
  
  // We'll use a regex to match labels.
  content = content.replace(/<label([^>]*)>(.*?)<\/label>/gs, (match, attrs, inner) => {
    // If it already has InfoTooltip, skip
    if (inner.includes('InfoTooltip')) return match;
    
    // We will clean the inner text a bit to find a match
    let cleanInner = inner.replace(/\{t\(['"](.*?)['"]\)\}/g, '$1')
                          .replace(/<.*?>/g, '')
                          .replace(/\{.*?\}/g, '')
                          .trim();
                          
    let tooltipText = getTooltip(cleanInner);
    
    // Add tooltip inside the label. We make the label a flex container if it's not already, or just append it.
    // The easiest is to just append it inside the label.
    // Ensure the label has flex items-center if possible, but appending is safer without breaking styles.
    let newAttrs = attrs;
    if (!newAttrs.includes('flex')) {
       newAttrs = newAttrs.replace(/className=['"](.*?)['"]/, (m, c) => `className="${c} flex items-center"`);
    } else {
       newAttrs = newAttrs.replace(/className=['"](.*?)['"]/, (m, c) => {
          if (!c.includes('items-center')) return `className="${c} items-center"`;
          return m;
       });
    }
    
    // Some labels don't have className
    if (newAttrs === attrs && !attrs.includes('className')) {
       newAttrs += ' className="flex items-center"';
    }

    return `<label${newAttrs}>${inner} <InfoTooltip text={t('${cleanInner.replace(/\s+/g, '_').toLowerCase()}_tooltip', '${tooltipText.replace(/'/g, "\\'")}')} /></label>`;
  });
  
  fs.writeFileSync(filePath, content, 'utf8');
});

console.log("Done updating forms.");
