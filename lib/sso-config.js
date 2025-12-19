/**
 * SSO Configuration Utility (LMS)
 * Detects SSO mode and provides configuration for LMS
 * 
 * To switch modes, set NEXT_PUBLIC_SSO_MODE in .env.local:
 * - 'subdomain' - Use cookie-based SSO (requires NEXT_PUBLIC_ROOT_DOMAIN)
 * - 'different-domain' - Use token-based SSO (current implementation)
 * - Leave empty - Auto-detect based on hostname
 * 
 * See SSO_MODE_CONFIG.md for detailed configuration guide
 */

/**
 * Get SSO mode from environment or auto-detect
 * @param {string} hostname - Current hostname
 * @returns {string} - 'subdomain' or 'different-domain'
 */
export function getSSOMode(hostname) {
  // Check environment variable first
  const envMode = process.env.NEXT_PUBLIC_SSO_MODE;
  if (envMode === 'subdomain' || envMode === 'different-domain') {
    return envMode;
  }

  // Auto-detect based on hostname
  if (!hostname) {
    return 'different-domain'; // Default
  }

  const host = hostname.split(':')[0];
  const parts = host.split('.');
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
  
  if (rootDomain && host.endsWith(`.${rootDomain}`)) {
    return 'subdomain';
  }

  if (parts.length >= 3 && parts[0] !== 'www') {
    return 'subdomain';
  }

  return 'different-domain';
}

/**
 * Get root domain from hostname
 * @param {string} hostname - Current hostname
 * @returns {string|null} - Root domain or null
 */
export function getRootDomain(hostname) {
  if (!hostname) return null;

  const host = hostname.split(':')[0];
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN;

  if (rootDomain) {
    return rootDomain;
  }

  const parts = host.split('.');
  
  if (parts.length >= 3) {
    return parts.slice(-2).join('.');
  }

  if (parts.length === 2) {
    return host;
  }

  return null;
}

/**
 * Get tenant domains for subdomain mode
 * @returns {Array<string>} - Array of tenant domains
 */
export function getTenantDomains() {
  const envTenants = process.env.NEXT_PUBLIC_TENANT_DOMAINS;
  if (envTenants) {
    return envTenants.split(',').map(d => d.trim());
  }

  const rootDomain = getRootDomain(typeof window !== 'undefined' ? window.location.hostname : '');
  if (rootDomain) {
    return [
      `learning.${rootDomain}`,
      `pmp.${rootDomain}`,
      `prince2.${rootDomain}`,
    ];
  }

  return [];
}

/**
 * Get SSO configuration object
 * @param {string} hostname - Current hostname
 * @returns {Object} - SSO configuration
 */
export function getSSOConfig(hostname) {
  const mode = getSSOMode(hostname);
  const rootDomain = getRootDomain(hostname);
  const tenantDomains = getTenantDomains();

  return {
    mode,
    rootDomain,
    tenantDomains,
    isSubdomainMode: mode === 'subdomain',
    isDifferentDomainMode: mode === 'different-domain',
  };
}
