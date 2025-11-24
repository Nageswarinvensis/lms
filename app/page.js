import Link from "next/link";
import { getTenants } from "./tenant-config";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { Building2, Calendar, Globe, FileText } from "lucide-react";

export default async function HomePage() {
  // Get data from API
  const tenants = await getTenants();
  
  return (
    <Box className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Box className="container mx-auto px-4 py-12">
        {/* Header */}
        <Box className="mb-12 text-center">
          <Text variant="h1" className="mb-4">
            Tenant Management System
          </Text>
          <Text className="text-xl text-gray-600 max-w-2xl mx-auto">
            Browse and manage tenant organizations and their content pages
          </Text>
        </Box>

        {/* Tenants Grid */}
        {tenants.length === 0 ? (
          <Box className="text-center py-20">
            <Text className="text-gray-500 text-lg">No tenants available</Text>
          </Box>
        ) : (
          <Box className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tenants.map((tenant) => (
              <Card 
                key={tenant.id}
                className="hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/50"
              >
                <CardHeader>
                  <Box className="flex items-start justify-between">
                    <Box className="flex items-center gap-3">
                      <Box className="p-2 bg-primary/10 rounded-lg">
                        <Building2 className="h-6 w-6 text-primary" />
                      </Box>
                      <Box>
                        <CardTitle className="text-2xl mb-1">
                          {tenant.name}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-2">
                          <Globe className="h-4 w-4" />
                          <span className="font-medium">{tenant.domain}</span>
                        </CardDescription>
                      </Box>
                    </Box>
                    <Badge variant="secondary" className="text-sm">
                      {tenant.pages?.length || 0} Pages
                    </Badge>
                  </Box>
                </CardHeader>

                <CardContent>
                  {/* Quick Preview of Pages */}
                  {tenant.pages && tenant.pages.length > 0 ? (
                    <Box className="space-y-3">
                      <Text className="text-sm font-medium text-gray-700 mb-2">
                        Available Pages:
                      </Text>
                      <Box className="flex flex-wrap gap-2">
                        {tenant.pages.slice(0, 3).map((page) => (
                          <Badge 
                            key={page.id} 
                            variant="outline"
                            className="text-xs"
                          >
                            <FileText className="h-3 w-3 mr-1" />
                            {page.content?.title || page.slug}
                          </Badge>
                        ))}
                        {tenant.pages.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{tenant.pages.length - 3} more
                          </Badge>
                        )}
                      </Box>
                    </Box>
                  ) : (
                    <Text className="text-sm text-gray-500 italic">
                      No pages available
                    </Text>
                  )}

                  <Box className="mt-4 pt-4 border-t flex items-center gap-2 text-xs text-gray-500">
                    <Calendar className="h-3 w-3" />
                    <span>
                      Created: {new Date(tenant.created_at).toLocaleDateString()}
                    </span>
                  </Box>
                </CardContent>

                <CardFooter className="flex gap-2">
                  <Button asChild className="flex-1">
                    <Link href={`/tenant/${tenant.id}`}>
                      View Pages
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}

