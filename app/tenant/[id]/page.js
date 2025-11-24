import { getTenantById, getPagesByTenant } from "../../tenant-config";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { ArrowLeft, Building2, Calendar, FileText, Tag, Clock } from "lucide-react";

export default async function TenantDetail({ params }) {
  const { id } = await params;

  // Find tenant by ID
  const tenant = await getTenantById(id);
  const pages = await getPagesByTenant(id);

  if (!tenant) {
    return (
      <Box className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Tenant Not Found</CardTitle>
            <CardDescription>
              The requested organization could not be found.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild variant="outline">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Tenants
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </Box>
    );
  }

  return (
    <Box className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Box className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Header Section */}
        <Box className="mb-8">
          <Button asChild variant="ghost" className="mb-6">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tenants
            </Link>
          </Button>
        </Box>

        {/* Tenant Overview */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <Box className="flex items-start justify-between">
              <Box className="flex items-center gap-4">
                <Box className="p-3 bg-primary/10 rounded-lg">
                  <Building2 className="h-8 w-8 text-primary" />
                </Box>
                <Box>
                  <CardTitle className="text-3xl mb-2">{tenant.name}</CardTitle>
                  <CardDescription className="text-base">
                    Domain: <span className="font-semibold">{tenant.domain}</span>
                  </CardDescription>
                  <Box className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                    <Calendar className="h-4 w-4" />
                    <span>Created: {new Date(tenant.created_at).toLocaleDateString()}</span>
                  </Box>
                </Box>
              </Box>
              <Box className="text-center p-6 bg-primary/10 rounded-lg">
                <Box className="text-4xl font-bold text-primary mb-1">
                  {pages.length}
                </Box>
                <Box className="text-sm text-gray-600 font-medium">
                  Pages Available
                </Box>
              </Box>
            </Box>
          </CardHeader>
        </Card>

        {/* Pages Grid */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <FileText className="h-6 w-6" />
              Available Pages
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pages.length === 0 ? (
              <Box className="text-center py-12 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <Text>No pages available for this organization.</Text>
              </Box>
            ) : (
              <Box className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pages.map((page) => (
                  <Card 
                    key={page.id}
                    className="hover:shadow-md transition-all duration-200 border-2 hover:border-primary/30"
                  >
                    <CardHeader>
                      <Box className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg line-clamp-2">
                          {page.content?.title || "Untitled Page"}
                        </CardTitle>
                      </Box>
                      <Box className="flex flex-wrap gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          <Tag className="h-3 w-3 mr-1" />
                          {page.page_type}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {page.category?.name || "Unknown"}
                        </Badge>
                      </Box>
                    </CardHeader>
                    <CardContent>
                      <Text className="text-sm text-gray-600 line-clamp-3 mb-4">
                        {page.content?.description 
                          ? (page.content.description.length > 150 
                              ? page.content.description.substring(0, 150) + "..." 
                              : page.content.description
                            )
                          : "No description available"
                        }
                      </Text>
                      <Box className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                        <Box className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>Created: {new Date(page.created_at).toLocaleDateString()}</span>
                        </Box>
                        {page.updated_at !== page.created_at && (
                          <Box className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>Updated: {new Date(page.updated_at).toLocaleDateString()}</span>
                          </Box>
                        )}
                      </Box>
                      <Badge variant="outline" className="text-xs font-mono">
                        {page.slug}
                      </Badge>
                    </CardContent>
                    <CardFooter>
                      <Button asChild className="w-full">
                        <Link href={`/page/${page.slug}`}>
                          View Page Content
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}

