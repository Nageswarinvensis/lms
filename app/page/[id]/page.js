import { getPageBySlug } from "../../tenant-config";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { ArrowLeft, Building2, Calendar, FileText, Tag, Clock, ExternalLink } from "lucide-react";

export default async function PageDetail({ params }) {
  const { id } = await params;

  // Find page by slug
  const page = await getPageBySlug(id);

  if (!page) {
    return (
      <Box className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Page Not Found</CardTitle>
            <CardDescription>
              The requested page could not be found.
              <br />
              <Text className="text-xs italic mt-2 block">
                Try accessing via tenant hierarchy or check the slug.
              </Text>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Tenants
              </Link>
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Box className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header Section */}
        <Box className="mb-8">
          <Button asChild variant="ghost" className="mb-6">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tenants
            </Link>
          </Button>
        </Box>

        {/* Main Content */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-4xl mb-4">
              {page.content?.title || "Untitled Page"}
            </CardTitle>
            
            {/* Tenant Information */}
            <Box className="bg-primary/5 border-l-4 border-primary p-4 rounded-r-lg">
              <Box className="flex items-center gap-2 mb-2">
                <Building2 className="h-5 w-5 text-primary" />
                <Text variant="h4" className="font-semibold text-gray-700">Organization</Text>
              </Box>
              <Text className="text-lg font-bold text-gray-900 mb-1">
                {page.tenant?.name || "Unknown Organization"}
              </Text>
              <Box className="flex items-center gap-4 text-sm text-gray-600">
                <span>Domain: <span className="font-medium">{page.tenant?.domain || "Unknown"}</span></span>
                <span className="text-gray-400">|</span>
                <span>Slug: <code className="bg-gray-100 px-2 py-1 rounded text-xs">{page.slug}</code></span>
              </Box>
            </Box>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Page Metadata */}
            <Box className="bg-gray-50 p-6 rounded-lg">
              <Text variant="h4" className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Page Details
              </Text>
              <Box className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <Box className="space-y-2">
                  <Box>
                    <span className="font-medium text-gray-700">Type:</span>{" "}
                    <Badge variant="secondary" className="ml-2">
                      {page.page_type}
                    </Badge>
                  </Box>
                  <Box>
                    <span className="font-medium text-gray-700">Category:</span>{" "}
                    <Badge variant="outline" className="ml-2">
                      {page.category?.name || "Unknown"}
                    </Badge>
                  </Box>
                </Box>
                <Box className="space-y-2">
                  <Box className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="font-medium text-gray-700">Created:</span>{" "}
                    <span className="text-gray-600">
                      {page.created_at ? new Date(page.created_at).toLocaleDateString() : "Unknown"}
                    </span>
                  </Box>
                  <Box className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span className="font-medium text-gray-700">Updated:</span>{" "}
                    <span className="text-gray-600">
                      {page.updated_at ? new Date(page.updated_at).toLocaleDateString() : "Unknown"}
                    </span>
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* Page Content */}
            <Box>
              <Text variant="h3" className="text-xl font-semibold text-gray-900 mb-4">Content</Text>
              <Box className="bg-white border-2 border-gray-200 rounded-lg p-6">
                <Text className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {page.content?.description || "No description available for this page."}
                </Text>
              </Box>
            </Box>

         
          </CardContent>
        </Card>

        {/* Breadcrumb Navigation */}
        <Card className="mt-6 shadow-sm">
          <CardContent className="pt-6">
            <Box className="flex items-center gap-2 text-sm text-gray-600 flex-wrap">
              <strong className="text-gray-900">Navigation:</strong>
              <Link href="/" className="text-primary hover:underline">
                Tenants
              </Link>
              <span>→</span>
              <Link 
                href={`/tenant/${page.tenant?.id}`} 
                className="text-primary hover:underline"
              >
                {page.tenant?.name}
              </Link>
              <span>→</span>
              <span className="text-gray-900 font-medium">
                {page.content?.title || page.slug}
              </span>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}

