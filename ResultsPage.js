import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Search } from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'sonner';

const ResultsPage = () => {
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    student_id: '',
    exam_name: '',
    subject: '',
    marks_obtained: '',
    total_marks: '',
    grade: '',
    exam_date: '',
    remarks: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resultsRes, studentsRes] = await Promise.all([
        api.get('/results'),
        api.get('/students')
      ]);
      setResults(resultsRes.data);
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
      await api.post('/results', formData);
      toast.success('Result added successfully');
      fetchData();
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add result');
    }
  };

  const resetForm = () => {
    setFormData({ student_id: '', exam_name: '', subject: '', marks_obtained: '', total_marks: '', grade: '', exam_date: '', remarks: '' });
    setIsAddDialogOpen(false);
  };

  const filteredResults = results.filter(result =>
    result.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.exam_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getGradeColor = (percentage) => {
    if (percentage >= 90) return 'bg-green-100 text-green-700';
    if (percentage >= 75) return 'bg-blue-100 text-blue-700';
    if (percentage >= 60) return 'bg-yellow-100 text-yellow-700';
    if (percentage >= 40) return 'bg-orange-100 text-orange-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className="space-y-6" data-testid="results-page">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-2">Results</h1>
          <p className="text-base text-slate-600">Manage student exam results and grades</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="add-result-button" className="bg-slate-900 hover:bg-slate-800 active:scale-95 transition-all">
              <Plus className="h-4 w-4 mr-2" />
              Add Result
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Exam Result</DialogTitle>
              <DialogDescription>Enter student exam marks and grades</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="student_id">Student *</Label>
                <select
                  id="student_id"
                  data-testid="result-student-select"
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="exam_name">Exam Name *</Label>
                  <Input
                    id="exam_name"
                    data-testid="result-exam-input"
                    value={formData.exam_name}
                    onChange={(e) => setFormData({ ...formData, exam_name: e.target.value })}
                    placeholder="e.g., Mid-term, Final"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject *</Label>
                  <Input
                    id="subject"
                    data-testid="result-subject-input"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g., Mathematics"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="marks_obtained">Marks Obtained *</Label>
                  <Input
                    id="marks_obtained"
                    data-testid="result-marks-input"
                    type="number"
                    step="0.01"
                    value={formData.marks_obtained}
                    onChange={(e) => setFormData({ ...formData, marks_obtained: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="total_marks">Total Marks *</Label>
                  <Input
                    id="total_marks"
                    data-testid="result-total-input"
                    type="number"
                    step="0.01"
                    value={formData.total_marks}
                    onChange={(e) => setFormData({ ...formData, total_marks: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="grade">Grade</Label>
                  <Input
                    id="grade"
                    value={formData.grade}
                    onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                    placeholder="e.g., A+, B"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exam_date">Exam Date *</Label>
                  <Input
                    id="exam_date"
                    type="date"
                    value={formData.exam_date}
                    onChange={(e) => setFormData({ ...formData, exam_date: e.target.value })}
                    required
                  />
                </div>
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
                <Button type="submit" data-testid="result-submit-button" className="bg-slate-900 hover:bg-slate-800">Add Result</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Exam Results</CardTitle>
              <CardDescription>{filteredResults.length} results recorded</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                data-testid="search-results-input"
                placeholder="Search results..."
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
          ) : filteredResults.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50">
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Student</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Class</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Exam</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Subject</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Marks</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Percentage</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Grade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredResults.map((result) => (
                    <TableRow key={result.id} data-testid={`result-row-${result.id}`} className="hover:bg-slate-50 transition-colors">
                      <TableCell className="font-medium">{result.student_name}</TableCell>
                      <TableCell>{result.class_name}</TableCell>
                      <TableCell>{result.exam_name}</TableCell>
                      <TableCell>{result.subject}</TableCell>
                      <TableCell>
                        <code className="font-mono text-sm">{result.marks_obtained}/{result.total_marks}</code>
                      </TableCell>
                      <TableCell>
                        <Badge className={getGradeColor(result.percentage)} variant="secondary">
                          {result.percentage}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold">{result.grade || '-'}</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-center text-slate-500 py-8">No results found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ResultsPage;
