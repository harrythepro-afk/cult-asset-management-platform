"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Asset, AssetBooking, AssetIssue, AssetMaintenance } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate, formatCurrency } from "@/lib/utils";
import { 
  Edit2, 
  Trash2, 
  Calendar, 
  Wrench, 
  Clock, 
  User, 
  FileText, 
  DollarSign, 
  ShieldCheck, 
  Download, 
  Printer,
  ChevronLeft,
  Laptop
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";

interface AssetDetailProps {
  asset: Asset;
  bookings: AssetBooking[];
  issues: AssetIssue[];
  maintenanceList: AssetMaintenance[];
}

export const AssetDetail: React.FC<AssetDetailProps> = ({
  asset,
  bookings,
  issues,
  maintenanceList,
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const { hasPermission } = useAuth();
  const [loading, setLoading] = useState(false);

  const canEdit = hasPermission("assets", "update");
  const canDelete = hasPermission("assets", "delete");
  const canBook = hasPermission("bookings", "create");
  const canManageMaintenance = hasPermission("maintenance", "create");

  // Determine QR Code image URL (uses the tag/serial if no direct base64 image data is stored)
  const qrUrl = asset.qrCode.startsWith("data:image")
    ? asset.qrCode
    : `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=0f172a&data=${encodeURIComponent(asset.qrCode)}`;

  const handleDelete = async () => {
    if (!window.confirm("Are you absolutely sure you want to delete this asset?")) return;
    setLoading(true);
    try {
      await api.delete(`/assets/${asset.id}`);
      toast({ title: "Asset deleted successfully", variant: "success" });
      router.push("/assets");
    } catch (err: any) {
      toast({ title: err.response?.data?.message || "Failed to delete asset", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = () => {
    const link = document.createElement("a");
    link.href = qrUrl;
    link.download = `QR-${asset.assetTag}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const printQR = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Asset Tag - ${asset.assetTag}</title>
          <style>
            body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; }
            .tag-card { border: 2px solid #334155; padding: 20px; border-radius: 12px; text-align: center; max-width: 300px; }
            img { width: 180px; height: 180px; margin-bottom: 15px; }
            h2 { margin: 0 0 5px 0; color: #0f172a; font-size: 20px; }
            p { margin: 0; color: #64748b; font-size: 14px; font-weight: bold; }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="tag-card">
            <img src="${qrUrl}" alt="QR" />
            <h2>${asset.name}</h2>
            <p>TAG: ${asset.assetTag}</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Back & Top Actions */}
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => router.back()} className="border-slate-800 text-slate-300 hover:bg-slate-900">
          <ChevronLeft className="h-4 w-4 mr-1" /> Back to Assets
        </Button>
        
        <div className="flex items-center space-x-2">
          {canEdit && (
            <Button variant="outline" size="sm" asChild className="border-slate-800 text-slate-300 hover:bg-slate-900">
              <Link href={`/assets/${asset.id}/edit`}>
                <Edit2 className="h-4 w-4 mr-1" /> Edit Asset
              </Link>
            </Button>
          )}
          {canDelete && (
            <Button variant="destructive" size="sm" onClick={handleDelete} disabled={loading}>
              <Trash2 className="h-4 w-4 mr-1" /> Delete
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left/Middle Columns: Details Card */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
            <CardHeader className="flex flex-col md:flex-row md:items-center justify-between space-y-2 md:space-y-0 pb-4 border-b border-slate-900">
              <div className="flex items-center space-x-4">
                <div className="h-16 w-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 overflow-hidden shadow-glass">
                  {asset.imageUrl ? (
                    <img
                      src={asset.imageUrl.startsWith("http") ? asset.imageUrl : `${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "")}${asset.imageUrl}`}
                      alt={asset.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Laptop className="h-8 w-8 text-slate-600" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white leading-tight">{asset.name}</h2>
                  <p className="text-xs text-slate-550 mt-0.5 font-medium">Tag ID: {asset.assetTag}</p>
                </div>
              </div>
              
              <div className="flex space-x-2 shrink-0">
                <StatusBadge status={asset.status} type="assetStatus" />
                <StatusBadge status={asset.condition} type="assetCondition" />
              </div>
            </CardHeader>
            
            <CardContent className="pt-6 space-y-6">
              {/* Description */}
              {asset.description && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-slate-400">DESCRIPTION</h3>
                  <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/20 p-3 rounded-lg border border-slate-900/60">
                    {asset.description}
                  </p>
                </div>
              )}

              {/* Grid of properties */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block">SERIAL NUMBER</span>
                  <span className="text-sm font-medium text-slate-200">{asset.serialNumber || "N/A"}</span>
                </div>
                
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block">CATEGORY</span>
                  <span className="text-sm font-medium text-slate-200">{asset.category?.name || "N/A"}</span>
                </div>
                
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block">LOCATION</span>
                  <span className="text-sm font-medium text-slate-200">{asset.location?.name || "Unassigned"}</span>
                </div>
                
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block">PURCHASE COST</span>
                  <span className="text-sm font-semibold text-slate-200 flex items-center">
                    <DollarSign className="h-3.5 w-3.5 text-slate-500 mr-0.5" />
                    {formatCurrency(asset.purchaseCost)}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block">PURCHASE DATE</span>
                  <span className="text-sm font-medium text-slate-200">{formatDate(asset.purchaseDate)}</span>
                </div>

                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block">WARRANTY EXPIRY</span>
                  <span className="text-sm font-medium text-slate-200">{formatDate(asset.warrantyExpiry)}</span>
                </div>

                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block">VENDOR</span>
                  <span className="text-sm font-medium text-slate-200">{asset.vendor?.name || "N/A"}</span>
                </div>
              </div>

              {asset.notes && (
                <div className="pt-4 border-t border-slate-900 space-y-1.5">
                  <h3 className="text-xs font-semibold text-slate-400">INTERNAL NOTES</h3>
                  <p className="text-xs text-slate-400 bg-slate-900/10 p-3 rounded-lg border border-slate-900/30">
                    {asset.notes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* History Lists */}
          <Tabs defaultValue="bookings" className="w-full">
            <TabsList className="bg-slate-950 border border-slate-800 text-slate-400">
              <TabsTrigger value="bookings" className="data-[state=active]:bg-slate-900">Bookings</TabsTrigger>
              <TabsTrigger value="issues" className="data-[state=active]:bg-slate-900">Checkouts</TabsTrigger>
              <TabsTrigger value="maintenance" className="data-[state=active]:bg-slate-900">Maintenance</TabsTrigger>
            </TabsList>
            
            {/* Bookings */}
            <TabsContent value="bookings" className="pt-2">
              <Card className="border-slate-800 bg-slate-950/40">
                <CardContent className="p-0">
                  {bookings.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">No booking requests found.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-900/50 text-slate-400 uppercase font-semibold">
                          <tr>
                            <th className="p-3">User</th>
                            <th className="p-3">Reason</th>
                            <th className="p-3">Schedule</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900">
                          {bookings.map((b) => (
                            <tr key={b.id}>
                              <td className="p-3 font-semibold text-slate-200">
                                {b.requester?.firstName} {b.requester?.lastName}
                              </td>
                              <td className="p-3 text-slate-400">{b.purpose}</td>
                              <td className="p-3 text-slate-400">
                                {formatDate(b.startDate)} - {formatDate(b.endDate)}
                              </td>
                              <td className="p-3">
                                <StatusBadge status={b.status} type="booking" />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Checkout Issues */}
            <TabsContent value="issues" className="pt-2">
              <Card className="border-slate-800 bg-slate-950/40">
                <CardContent className="p-0">
                  {issues.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">No checkout history found.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-900/50 text-slate-400 uppercase font-semibold">
                          <tr>
                            <th className="p-3">Issued To</th>
                            <th className="p-3">Issue Date</th>
                            <th className="p-3">Expected Return</th>
                            <th className="p-3">Return Date</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900">
                          {issues.map((i) => (
                            <tr key={i.id}>
                              <td className="p-3 font-semibold text-slate-200">
                                {i.issuedTo?.firstName} {i.issuedTo?.lastName}
                              </td>
                              <td className="p-3 text-slate-400">{formatDate(i.issueDate)}</td>
                              <td className="p-3 text-slate-400">{formatDate(i.expectedReturn)}</td>
                              <td className="p-3 text-slate-400">
                                {i.returnRecord ? formatDate(i.returnRecord.returnDate) : "-"}
                              </td>
                              <td className="p-3">
                                <StatusBadge status={i.status} type="issue" />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Maintenance */}
            <TabsContent value="maintenance" className="pt-2">
              <Card className="border-slate-800 bg-slate-950/40">
                <CardContent className="p-0">
                  {maintenanceList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">No maintenance records found.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-900/50 text-slate-400 uppercase font-semibold">
                          <tr>
                            <th className="p-3">Maintenance Task</th>
                            <th className="p-3">Scheduled</th>
                            <th className="p-3">Completed</th>
                            <th className="p-3">Cost</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900">
                          {maintenanceList.map((m) => (
                            <tr key={m.id}>
                              <td className="p-3 font-semibold text-slate-200">
                                <div>{m.title}</div>
                                <div className="text-[10px] text-slate-500">{m.notes}</div>
                              </td>
                              <td className="p-3 text-slate-400">{formatDate(m.scheduledDate)}</td>
                              <td className="p-3 text-slate-400">{m.completedDate ? formatDate(m.completedDate) : "-"}</td>
                              <td className="p-3 text-slate-400 font-semibold">{formatCurrency(m.cost)}</td>
                              <td className="p-3">
                                <StatusBadge status={m.status} type="maintenance" />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column: QR Code & Quick Actions */}
        <div className="space-y-6 col-span-1">
          {/* QR Code Container */}
          <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass text-center">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-base font-semibold">Asset QR Code</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center p-6 space-y-4">
              <div className="bg-white p-3 rounded-lg border-2 border-slate-850 shadow-glass-glow flex items-center justify-center">
                <img
                  src={qrUrl}
                  alt={`QR tag - ${asset.assetTag}`}
                  className="h-44 w-44 object-contain"
                />
              </div>
              <div className="text-xs font-semibold text-slate-350">{asset.assetTag}</div>
              
              <div className="flex w-full space-x-2 pt-2">
                <Button variant="outline" size="sm" onClick={downloadQR} className="flex-1 border-slate-800 text-slate-300 hover:bg-slate-900 text-xs h-8">
                  <Download className="h-3.5 w-3.5 mr-1" /> Download
                </Button>
                <Button variant="outline" size="sm" onClick={printQR} className="flex-1 border-slate-800 text-slate-300 hover:bg-slate-900 text-xs h-8">
                  <Printer className="h-3.5 w-3.5 mr-1" /> Print
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions Panel */}
          <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-semibold">Quick Operations</CardTitle>
            </CardHeader>
            <CardContent className="p-4 flex flex-col space-y-2.5">
              {canBook && asset.status === "AVAILABLE" && (
                <Button className="w-full text-xs font-medium" asChild>
                  <Link href={`/bookings/new?assetId=${asset.id}`}>
                    <Calendar className="h-3.5 w-3.5 mr-1.5" /> Book Asset
                  </Link>
                </Button>
              )}
              
              {canManageMaintenance && asset.status === "AVAILABLE" && (
                <Button
                  variant="outline"
                  className="w-full text-xs border-slate-800 text-slate-350 hover:bg-slate-900"
                  asChild
                >
                  <Link href={`/maintenance/new?assetId=${asset.id}`}>
                    <Wrench className="h-3.5 w-3.5 mr-1.5 text-blue-500" /> Send to Maintenance
                  </Link>
                </Button>
              )}

              {asset.status === "BOOKED" && (
                <div className="text-xs text-slate-400 text-center py-2 border border-slate-900 rounded-lg bg-slate-900/10">
                  This asset is reserved. Approve checkout bookings to issue.
                </div>
              )}

              {asset.status === "ISSUED" && (
                <div className="text-xs text-slate-400 text-center py-2 border border-slate-900 rounded-lg bg-slate-900/10">
                  This asset is currently checked out. Run check-in to return.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AssetDetail;
