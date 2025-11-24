// Fallback data for initial load
const FALLBACK_TENANTS = [
  {
    id: "5d45d809-279d-4260-850c-6d3b15bb5dad",
    domain: "test2",
    name: "Test2 Organization",
    pages: [
      {
        id: 1,
        slug: "pmp-certification",
        page_type: "generic",
        content: {
          title: "PMP Certification (Fallback)",
          description: "The Project Management Professional (PMP) certification is a globally recognized credential offered by the Project Management Institute (PMI)."
        },
        tenant_id: "5d45d809-279d-4260-850c-6d3b15bb5dad",
        category_id: 1,
        created_at: "2025-11-20T08:36:37.184Z",
        updated_at: "2025-11-20T08:44:43.101Z",
        category: {
          id: 1,
          name: "Project Management",
          tenant_id: "5d45d809-279d-4260-850c-6d3b15bb5dad",
          created_at: "2025-11-20T08:30:17.778Z",
          updated_at: "2025-11-20T08:30:17.778Z"
        }
      }
    ],
    created_at: "2025-11-20T08:30:09.955Z",
    updated_at: "2025-11-20T08:30:09.955Z"
  }
];

// Cache for API data
let cachedTenants = null;
let lastFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Function to fetch tenants from external API
async function fetchTenantsFromAPI() {
  try {
    const response = await fetch('http://10.80.5.254:3000/api/pages', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-cache' // Ensure fresh data
    });

    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`);
    }

    const result = await response.json();
    
    // The API returns an array of tenant objects, each with a "pages" array
    // We keep this structure for the hierarchical navigation
    if (Array.isArray(result)) {
      return result;
    }
    
    if (result.data && Array.isArray(result.data)) {
      return result.data;
    }
    
    throw new Error('Invalid API response format');
  } catch (error) {
    console.error('Failed to fetch from external API:', error);
    return FALLBACK_TENANTS;
  }
}

// Main function to get tenants (with caching)
export async function getTenants() {
  const now = Date.now();
  
  // Return cached data if still valid
  if (cachedTenants && (now - lastFetchTime) < CACHE_DURATION) {
    return cachedTenants;
  }
  
  // Fetch fresh data
  const tenants = await fetchTenantsFromAPI();
  cachedTenants = tenants;
  lastFetchTime = now;
  
  return tenants;
}

// Sync access for middleware compatibility
export let TENANTS = FALLBACK_TENANTS;

// Initialize async data loading
if (typeof window === 'undefined') {
  // Server-side: Initialize with API data
  getTenants().then(data => {
    TENANTS = data;
  }).catch(error => {
    console.error('Failed to initialize tenants:', error);
    TENANTS = FALLBACK_TENANTS;
  });
} else {
  // Client-side: Load API data
  getTenants().then(data => {
    TENANTS = data;
  });
}

// Helper functions for tenant management
export async function getAllTenants() {
  const tenants = await getTenants();
  return tenants.map(tenant => ({
    id: tenant.id,
    name: tenant.name,
    domain: tenant.domain,
    pageCount: tenant.pages?.length || 0,
    created_at: tenant.created_at
  }));
}

export async function getTenantById(tenantId) {
  const tenants = await getTenants();
  return tenants.find(tenant => tenant.id === tenantId);
}

export async function getPagesByTenant(tenantId) {
  const tenant = await getTenantById(tenantId);
  return tenant?.pages || [];
}

export async function getPageBySlug(slug) {
  const tenants = await getTenants();
  for (const tenant of tenants) {
    if (tenant.pages) {
      const page = tenant.pages.find(p => p.slug === slug);
      if (page) {
        return {
          ...page,
          tenant: {
            id: tenant.id,
            name: tenant.name,
            domain: tenant.domain
          }
        };
      }
    }
  }
  return null;
}

// Utility functions
export async function refreshTenants() {
  cachedTenants = null;
  lastFetchTime = 0;
  return await getTenants();
}

// Function to get tenant data with fallback for sync access
export function getTenantBySlugSync(slug) {
  // For middleware compatibility - find page by slug in current TENANTS
  for (const tenant of TENANTS) {
    if (tenant.pages) {
      const page = tenant.pages.find(p => p.slug === slug);
      if (page) {
        return {
          ...page,
          tenant: {
            id: tenant.id,
            name: tenant.name,
            domain: tenant.domain
          }
        };
      }
    }
  }
  return null;
}

