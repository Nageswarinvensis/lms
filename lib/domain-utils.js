/**
 * Domain Utilities for LMS
 * Handles domain detection and parsing
 */

/**
 * Extract clean domain from hostname
 * Handles www. prefix, ports, and localhost
 */
export function getDomainFromHost(hostname) {
  if (!hostname) return null;
  
  // Remove port if present
  const host = hostname.split(':')[0];
  
  // Remove www. prefix
  const domain = host.replace(/^www\./, '');
  
  // Handle localhost for development
  if (domain === 'localhost' || domain === '127.0.0.1') {
    return 'localhost';
  }
  
  return domain;
}

/**
 * Check if hostname is in subdomain mode
 * @param {string} hostname - Hostname to check
 * @returns {boolean} - True if subdomain mode
 */
export function isSubdomainMode(hostname) {
  if (!hostname) return false;
  
  const host = hostname.split(':')[0];
  const parts = host.split('.');
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
  
  // Check if root domain is configured and hostname ends with it
  if (rootDomain && host.endsWith(`.${rootDomain}`)) {
    return true;
  }
  
  // If has 3+ parts and not www, likely subdomain
  if (parts.length >= 3 && parts[0] !== 'www') {
    return true;
  }
  
  return false;
}

/**
 * Get root domain from hostname
 * @param {string} hostname - Hostname to extract root domain from
 * @returns {string|null} - Root domain or null
 */
export function getRootDomain(hostname) {
  if (!hostname) return null;
  
  const host = hostname.split(':')[0];
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
  
  // If root domain is configured, use it
  if (rootDomain) {
    return rootDomain;
  }
  
  // Auto-detect: extract last 2 parts for subdomains
  const parts = host.split('.');
  
  // If has 3+ parts, root domain is last 2 parts
  // e.g., lms.example.com -> example.com
  if (parts.length >= 3) {
    return parts.slice(-2).join('.');
  }
  
  // If has 2 parts, it's already the root domain
  if (parts.length === 2) {
    return host;
  }
  
  return null;
}

/**
 * Get subdomain from hostname
 * @param {string} hostname - Hostname to extract subdomain from
 * @returns {string|null} - Subdomain part or null
 */
export function getSubdomain(hostname) {
  if (!hostname) return null;
  
  const host = hostname.split(':')[0];
  const parts = host.split('.');
  
  // If has 3+ parts, first part is subdomain
  // e.g., lms.example.com -> lms
  if (parts.length >= 3 && parts[0] !== 'www') {
    return parts[0];
  }
  
  // If has www, subdomain is second part
  // e.g., www.lms.example.com -> lms
  if (parts.length >= 4 && parts[0] === 'www') {
    return parts[1];
  }
  
  return null;
}
