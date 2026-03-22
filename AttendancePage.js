import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Calendar as CalendarIcon } from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

const AttendancePage = () => {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedClass, setSelectedClass] = useState('all');
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);
  const [bulkAttendance, setBulkAttendance] = useState({});

  useEffect(() => {
    fetchData();
  }, [selectedDate, selectedClass]);

  const fetchData = async () => {
    try {
      const params = {};
      if (selectedDate) params.date = selectedDate;
      if (selectedClass !== 'all') params.class_name = selectedClass;

      const [attendanceRes, studentsRes] = await Promise.all([
        api.get('/attendance', { params }),
        api.get('/students')
      ]);
      setAttendance(attendanceRes.data);
      setStudents(studentsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const openBulkDialog = () => {
    const classStudents = selectedClass === 'all'
      ? students
      : students.filter(s => s.class_name === selectedClass);

    const initialAttendance = {};
    classStudents.forEach(student => {
      const existing = attendance.find(a => a.student_id === student.id && a.date === selectedDate);
      initialAttendance[student.id] = existing ? existing.status : 'present';
    });

    setBulkAttendance(initialAttendance);
    setIsBulkDialogOpen(true);
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    try {
      const attendance_records = Object.entries(bulkAttendance).map(([student_id, status]) => ({
        student_id,
        status,
        remarks: ''
      }));

      await api.post('/attendance/bulk', {
        date: selectedDate,
        class_name: selectedClass,
        attendance_records
      });

      toast.success('Attendance marked successfully');
      fetchData();
      setIsBulkDialogOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to mark attendance');
    }
  };

  const classes = [...new Set(students.map(s => s.class_name))];

  const displayStudents = selectedClass === 'all'
    ? students
    : students.filter(s => s.class_name === selectedClass);

  const getAttendanceForStudent = (studentId) => {
    return attendance.find(a => a.student_id === studentId && a.date === selectedDate);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return 'bg-green-100 text-green-700';
      case 'absent': return 'bg-red-100 text-red-700';
      case 'late': return 'bg-yellow-100 text-yellow-700';
      case 'half-day': return 'bg-orange-100 text-orange-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6" data-testid="attendance-page">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-2">Attendance</h1>
          <p className="text-base text-slate-600">Track student attendance records</p>
        </div>
        <Button
          data-testid="mark-attendance-button"
          onClick={openBulkDialog}
          className="bg-slate-900 hover:bg-slate-800 active:scale-95 transition-all"
          disabled={selectedClass === 'all'}
        >
          <Plus className="h-4 w-4 mr-2" />
          Mark Attendance
        </Button>
      </div>

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle>Attendance Records</CardTitle>
              <CardDescription>View and manage daily attendance</CardDescription>
            </div>
            <div className="flex gap-3">
              <div className="space-y-1">
                <Label htmlFor="date-filter" className="text-xs">Date</Label>
                <Input
                  id="date-filter"
                  data-testid="attendance-date-filter"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-40"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="class-filter" className="text-xs">Class</Label>
                <select
                  id="class-filter"
                  data-testid="attendance-class-filter"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900/10 w-32 text-sm"
                >
                  <option value="all">All Classes</option>
                  {classes.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
            </div>
          ) : displayStudents.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50">
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Student Name</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Class</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Roll No</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Status</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-500">Marked By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayStudents.map((student) => {
                    const att = getAttendanceForStudent(student.id);
                    return (
                      <TableRow key={student.id} data-testid={`attendance-row-${student.id}`} className="hover:bg-slate-50 transition-colors">
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.class_name} {student.section}</TableCell>
                        <TableCell>
                          <code className="font-mono text-sm bg-slate-100 px-2 py-1 rounded">{student.roll_number}</code>
                        </TableCell>
                        <TableCell>
                          {att ? (
                            <Badge className={getStatusColor(att.status)} variant="secondary">
                              {att.status}
                            </Badge>
                          ) : (
                            <span className="text-slate-400 text-sm">Not marked</span>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">{att?.marked_by || '-'}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-center text-slate-500 py-8">No students found</p>
          )}
        </CardContent>
      </Card>

      <Dialog open={isBulkDialogOpen} onOpenChange={setIsBulkDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Mark Attendance - {selectedDate}</DialogTitle>
            <DialogDescription>Class {selectedClass}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBulkSubmit} className="space-y-4">
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {displayStudents.map((student) => (
                <div key={student.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">{student.name}</p>
                    <p className="text-sm text-slate-500">Roll: {student.roll_number}</p>
                  </div>
                  <select
                    data-testid={`attendance-status-${student.id}`}
                    value={bulkAttendance[student.id] || 'present'}
                    onChange={(e) => setBulkAttendance({ ...bulkAttendance, [student.id]: e.target.value })}
                    className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900/10"
                  >
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="late">Late</option>
                    <option value="half-day">Half Day</option>
                  </select>
                </div>
              ))}
            </div>
            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={() => setIsBulkDialogOpen(false)}>Cancel</Button>
              <Button type="submit" data-testid="attendance-submit-button" className="bg-slate-900 hover:bg-slate-800">Mark Attendance</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AttendancePage;
