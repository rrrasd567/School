import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, DollarSign, Search } from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'sonner';

const FeesPage = () => {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState(null);
  const [formData, setFormData] = useState({
    student_id: '',
    amount: '',
    fee_type: 'tuition',
    due_date: '',
    remarks: ''
  });
  const [paymentData, setPaymentData] = useState({
    paid_amount: '',
    payment_date: new Date().toISOString().split('T')[0],
    remarks: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [feesRes, studentsRes] = await Promise.all([
        api.get('/fees'),
        api.get('/students')
      ]);
      setFees(feesRes.data);
      setStudents(studentsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/fees', formData);
      toast.success('Fee record created successfully');
      fetchData();
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create fee record');
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/fees/${selectedFee.id}/payment`, paymentData);
      toast.success('Payment recorded successfully');
      fetchData();
      setIsPaymentDialogOpen(false);
      setSelectedFee(null);
      setPaymentData({ paid_amount: '', payment_date: new Date().toISOString().split('T')[0], remarks: '' });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to record payment');
    }
  };

  const resetForm = () => {
    setFormData({ student_id: '', amount: '', fee_type: 'tuition', due_date: '', remarks: '' });
    setIsAddDialogOpen(false);
  };

  const openPaymentDialog = (fee) => {
    setSelectedFee(fee);
    setPaymentData({
      paid_amount: fee.due_amount.toString(),
      payment_date: new Date().toISOString().split('T')[0],
      remarks: ''
    });
    setIsPaymentDialogOpen(true);
  };

  const filteredFees = fees.filter(fee =>
    fee.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    fee.class_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    fee.fee_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-orange-100 text-orange-700';
      case 'overdue': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6" data-testid="fees-page">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-2">Fee Management</h1>
          <p className="text-base text-slate-600">Track and manage student fee payments</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="add-fee-button" className="bg-slate-900 hover:bg-slate-800 active:scale-95 transition-all">
              <Plus className="h-4 w-4 mr-2" />
              Add Fee Record
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Fee Record</DialogTitle>
              <DialogDescription>Add a new fee record for a student</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="student_id">Student *</Label>
                <select
                  id="student_id"
                  data-testid="fee-student-select"
                  value={formData.student_id}
                  onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900/10"
                  required
                >
                  <option value="">Select a student</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} - Class {s.class_name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₹) *</Label>
                <Input
                  id="amount"
                  data-testid="fee-amount-input"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fee_type">Fee Type *</Label>
                <select
                  id="fee_type"
                  value={formData.fee_type}
                  onChange={(e) => setFormData({ ...formData, fee_type: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900/10"
                  required
                >
                  <option value="tuition">Tuition Fee</option>
                  <option value="transport">Transport Fee</option>
                  <option value="exam">Exam Fee</option>
                  <option value="library">Library Fee</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="due_date">Due Date *</Label>
                <Input
                  id="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="remarks">Remarks</Label>
                <Input
                  id="remarks"
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
                <Button type="submit" data-testid="fee-submit-button" className="bg-slate-900 hover:bg-slate-800">Create Record</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Fee Records</CardTitle>
              <CardDescription>{filteredFees.length} fee records</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                data-testid="search-fees-input"
                placeholder="Search fees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
            </div>
          ) : filteredFees.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50">
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Student</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Class</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Fee Type</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Amount</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Paid</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Due</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Status</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFees.map((fee) => (
                    <TableRow key={fee.id} data-testid={`fee-row-${fee.id}`} className="hover:bg-slate-50 transition-colors">
                      <TableCell className="font-medium">{fee.student_name}</TableCell>
                      <TableCell>{fee.class_name}</TableCell>
                      <TableCell className="capitalize">{fee.fee_type}</TableCell>
                      <TableCell>₹{fee.amount.toLocaleString()}</TableCell>
                      <TableCell className="text-green-600">₹{fee.paid_amount.toLocaleString()}</TableCell>
                      <TableCell className="text-orange-600">₹{fee.due_amount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(fee.status)} variant="secondary">
                          {fee.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {fee.status !== 'paid' && (
                          <Button
                            data-testid={`record-payment-${fee.id}`}
                            size="sm"
                            onClick={() => openPaymentDialog(fee)}
                            className="bg-slate-900 hover:bg-slate-800"
                          >
                            <DollarSign className="h-3 w-3 mr-1" />
                            Record Payment
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-center text-slate-500 py-8">No fee records found</p>
          )}
        </CardContent>
      </Card>

      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Recording payment for {selectedFee?.student_name} - {selectedFee?.fee_type}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePayment} className="space-y-4">
            <div className="space-y-2">
              <Label>Total Amount: ₹{selectedFee?.amount.toLocaleString()}</Label>
              <Label className="text-orange-600">Due Amount: ₹{selectedFee?.due_amount.toLocaleString()}</Label>
            </div>
            <div className="space-y-2">
              <Label htmlFor="paid_amount">Payment Amount (₹) *</Label>
              <Input
                id="paid_amount"
                data-testid="payment-amount-input"
                type="number"
                step="0.01"
                value={paymentData.paid_amount}
                onChange={(e) => setPaymentData({ ...paymentData, paid_amount: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_date">Payment Date *</Label>
              <Input
                id="payment_date"
                type="date"
                value={paymentData.payment_date}
                onChange={(e) => setPaymentData({ ...paymentData, payment_date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_remarks">Remarks</Label>
              <Input
                id="payment_remarks"
                value={paymentData.remarks}
                onChange={(e) => setPaymentData({ ...paymentData, remarks: e.target.value })}
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>Cancel</Button>
              <Button type="submit" data-testid="payment-submit-button" className="bg-slate-900 hover:bg-slate-800">Record Payment</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FeesPage;
