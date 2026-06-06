'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface RFQ {
  id: string;
  title: string;
  product_details: string;
  quantity: number;
  deadline: string;
  status: string;
}

export default function Dashboard() {
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ activeRfqs: 0, totalVendors: 1, purchaseOrders: 0 });
  
  // Form State variables
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [quantity, setQuantity] = useState('');
  const [deadline, setDeadline] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Queries data straight from PostgreSQL to prevent local path blocks
  const fetchData = async () => {
    try {
      const { data } = await supabase
        .from('rfqs')
        .select('*')
        .order('created_at', { ascending: false });

      if (data) {
        setRfqs(data);
        setStats(prev => ({ ...prev, activeRfqs: data.length }));
      }
    } catch (error) {
      console.error("Database sync issue:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const { data } = await supabase
          .from('rfqs')
          .select('*')
          .order('created_at', { ascending: false });

        if (isMounted && data) {
          setRfqs(data);
          setStats(prev => ({ ...prev, activeRfqs: data.length }));
        }
      } catch (error) {
        console.error("Database sync issue:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCreateRFQ = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('rfqs')
        .insert([
          { 
            title, 
            product_details: details, 
            quantity: parseInt(quantity), 
            deadline,
            status: 'Open',
            created_by: 'a1111111-1111-1111-1111-111111111111' 
          }
        ]);

      if (!error) {
        setTitle('');
        setDetails('');
        setQuantity('');
        setDeadline('');
        setIsDialogOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500 font-medium">Synchronizing with Cloud PostgreSQL Core Engine...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50/50 p-8 space-y-8 font-sans antialiased text-slate-900">
      {/* Upper Navigation Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">VendorBridge</h1>
            <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-200 font-semibold px-2.5 py-0.5 text-xs">v1.0.0 ERP</Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">Procurement Management Control Center • <span className="font-medium text-slate-700">Role: Procurement Officer</span></p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm transition-all duration-200">Create New RFQ</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Raise Procurement Request (RFQ)</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateRFQ} className="space-y-4 pt-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Requirement Title</label>
                <Input placeholder="e.g., Structural Grade Steel Plates" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Product Specifications</label>
                <Textarea placeholder="Provide exact dimensions, standards, tolerances..." value={details} onChange={(e) => setDetails(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Quantity Units</label>
                  <Input type="number" placeholder="500" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Bidding Deadline</label>
                  <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
                </div>
              </div>
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium mt-2">Publish RFQ to PostgreSQL</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Analytics Summary Matrices */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <Card className="bg-white border-slate-200/60 shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Pipeline RFQs</CardDescription>
          </CardHeader>
          <CardContent><div className="text-3xl font-extrabold text-blue-600 tracking-tight">{stats.activeRfqs}</div></CardContent>
        </Card>
        <Card className="bg-white border-slate-200/60 shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-400">Verified Vendors</CardDescription>
          </CardHeader>
          <CardContent><div className="text-3xl font-extrabold text-emerald-600 tracking-tight">{stats.totalVendors}</div></CardContent>
        </Card>
        <Card className="bg-white border-slate-200/60 shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Approvals</CardDescription>
          </CardHeader>
          <CardContent><div className="text-3xl font-extrabold text-amber-500 tracking-tight">3</div></CardContent>
        </Card>
        <Card className="bg-white border-slate-200/60 shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Monthly Spend</CardDescription>
          </CardHeader>
          <CardContent><div className="text-3xl font-extrabold text-slate-800 tracking-tight">₹4.8M</div></CardContent>
        </Card>
      </div>

      {/* Advanced Enterprise Modules Workflow Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Module A: RFQ Procurement Monitoring */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-white border-slate-200/60 shadow-sm rounded-xl overflow-hidden">
            <CardHeader className="border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-base font-bold">Procurement Tracking Pipeline</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {rfqs.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">No operational requests active. Create a new RFQ to start.</div>
              ) : (
                <Table>
                  <TableHeader className="bg-slate-50/70">
                    <TableRow>
                      <TableHead className="font-semibold text-xs text-slate-500">Requirement Title</TableHead>
                      <TableHead className="font-semibold text-xs text-slate-500">Volume</TableHead>
                      <TableHead className="font-semibold text-xs text-slate-500">Deadline</TableHead>
                      <TableHead className="font-semibold text-xs text-slate-500 text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rfqs.map((rfq) => (
                      <TableRow key={rfq.id} className="hover:bg-slate-50/40 transition-colors">
                        <TableCell className="font-medium text-slate-800">{rfq.title}</TableCell>
                        <TableCell className="text-slate-600 text-sm">{rfq.quantity} units</TableCell>
                        <TableCell className="text-slate-500 text-xs">{new Date(rfq.deadline).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 font-medium text-[11px]">Active Bidding</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Module B: Quotation Comparison Engine */}
          <Card className="bg-white border-slate-200/60 shadow-sm rounded-xl overflow-hidden">
            <CardHeader className="border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-base font-bold">Automated Quotation Matrix Evaluation Engine</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/70">
                  <TableRow>
                    <TableHead className="font-semibold text-xs text-slate-500">Bidder Identity</TableHead>
                    <TableHead className="font-semibold text-xs text-slate-500">Rate / Unit</TableHead>
                    <TableHead className="font-semibold text-xs text-slate-500">Lead Timeline</TableHead>
                    <TableHead className="font-semibold text-xs text-slate-500">Compliance Rating</TableHead>
                    <TableHead className="font-semibold text-xs text-slate-500 text-right">System Evaluation Flag</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow className="bg-emerald-50/30 hover:bg-emerald-50/50">
                    <TableCell className="font-semibold text-slate-800">Tata Steel Matrix Corp</TableCell>
                    <TableCell className="font-bold text-emerald-600">₹4,200</TableCell>
                    <TableCell className="text-slate-600 text-sm">4 Days</TableCell>
                    <TableCell className="text-slate-600 text-sm">⭐ 4.9/5.0</TableCell>
                    <TableCell className="text-right"><Badge className="bg-emerald-600 text-white font-semibold text-[10px]">🏆 Optimal Cost Option</Badge></TableCell>
                  </TableRow>
                  <TableRow className="hover:bg-slate-50/40">
                    <TableCell className="font-medium text-slate-800">Jindal Logistics Infrastructure</TableCell>
                    <TableCell className="text-slate-700 font-medium">₹4,650</TableCell>
                    <TableCell className="text-slate-500 text-sm">2 Days</TableCell>
                    <TableCell className="text-slate-600 text-sm">⭐ 4.5/5.0</TableCell>
                    <TableCell className="text-right"><Badge variant="secondary" className="text-slate-600 font-medium text-[10px]">Fastest Freight</Badge></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Module C: Invoicing Engine */}
        <div className="space-y-6">
          <Card className="bg-white border-slate-200/60 shadow-sm rounded-xl">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold">Document Automation Processing Hub</CardTitle>
            </CardHeader>
            <CardContent className="pt-5 space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono text-slate-400">PO-REF: #PO-2026-8841</span>
                  <Badge className="bg-amber-100 text-amber-800 border-amber-200 text-[10px]">Awaiting Signoff</Badge>
                </div>
                <h4 className="text-sm font-bold text-slate-800">Purchase Order Automation</h4>
                <p className="text-xs text-slate-500">Derived seamlessly from optimal evaluated quotation matrix.</p>
                <div className="border-t border-dashed border-slate-200 pt-2.5 flex justify-between text-xs font-semibold text-slate-700">
                  <span>Gross Valuation:</span>
                  <span>₹2,10,000</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono text-slate-400">INV-REF: #INV-9902</span>
                  <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-[10px]">Auto Generated</Badge>
                </div>
                <h4 className="text-sm font-bold text-slate-800">GST Invoice Audit Node</h4>
                <p className="text-xs text-slate-500">Computed state taxes (+18% structural integrated GST rate).</p>
                <div className="border-t border-dashed border-slate-200 pt-2.5 flex justify-between text-xs font-bold text-slate-900">
                  <span>Audited Grand Total:</span>
                  <span>₹2,47,800</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button variant="outline" className="text-xs font-semibold border-slate-200 hover:bg-slate-50 text-slate-700" onClick={() => window.print()}>🖨️ Print Document</Button>
                <Button className="text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white" onClick={() => alert('Dispatched document securely to onboarded vendors.')}>✉️ Dispatch to Vendor</Button>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}