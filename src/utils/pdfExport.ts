import jsPDF from 'jspdf';
import { Project, Task } from '@/types';
import { formatDate, isOverdue } from './dateUtils';

export const generateProjectReport = (
  project: Project,
  tasks: Task[],
  getUserName: (id: string | null) => string
) => {
  const doc = new jsPDF();
  let yPosition = 20;

  // Title
  doc.setFontSize(20);
  doc.text('Project Report', 20, yPosition);
  yPosition += 15;

  // Project Info
  doc.setFontSize(12);
  doc.text(`Project: ${project.name}`, 20, yPosition);
  yPosition += 8;
  doc.setFontSize(10);
  doc.text(`Description: ${project.description}`, 20, yPosition);
  yPosition += 6;
  doc.text(`Start Date: ${formatDate(project.startDate)}`, 20, yPosition);
  yPosition += 6;
  doc.text(`End Date: ${formatDate(project.endDate)}`, 20, yPosition);
  yPosition += 15;

  // Task Statistics
  const completedTasks = tasks.filter((t) => t.status === 'done');
  const pendingTasks = tasks.filter((t) => t.status !== 'done');
  const overdueTasks = tasks.filter((t) => isOverdue(t.endDate, t.status));

  doc.setFontSize(14);
  doc.text('Task Summary', 20, yPosition);
  yPosition += 10;
  doc.setFontSize(10);
  doc.text(`Total Tasks: ${tasks.length}`, 20, yPosition);
  yPosition += 6;
  doc.text(`Completed: ${completedTasks.length}`, 20, yPosition);
  yPosition += 6;
  doc.text(`Pending: ${pendingTasks.length}`, 20, yPosition);
  yPosition += 6;
  doc.text(`Overdue: ${overdueTasks.length}`, 20, yPosition);
  yPosition += 6;
  doc.text(
    `Progress: ${tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0}%`,
    20,
    yPosition
  );
  yPosition += 15;

  // Completed Tasks
  if (completedTasks.length > 0) {
    doc.setFontSize(12);
    doc.text('Completed Tasks', 20, yPosition);
    yPosition += 8;
    doc.setFontSize(9);

    completedTasks.forEach((task) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(`• ${task.name}`, 25, yPosition);
      yPosition += 5;
      doc.text(`  Assigned to: ${getUserName(task.assigneeId)}`, 25, yPosition);
      yPosition += 5;
      doc.text(`  Completed on: ${formatDate(task.endDate)}`, 25, yPosition);
      yPosition += 8;
    });
  }

  // Pending Tasks
  if (pendingTasks.length > 0) {
    yPosition += 5;
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    doc.setFontSize(12);
    doc.text('Pending Tasks', 20, yPosition);
    yPosition += 8;
    doc.setFontSize(9);

    pendingTasks.forEach((task) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(`• ${task.name}`, 25, yPosition);
      yPosition += 5;
      doc.text(`  Status: ${task.status.replace('_', ' ').toUpperCase()}`, 25, yPosition);
      yPosition += 5;
      doc.text(`  Assigned to: ${getUserName(task.assigneeId)}`, 25, yPosition);
      yPosition += 5;
      doc.text(`  Due: ${formatDate(task.endDate)}`, 25, yPosition);
      yPosition += 8;
    });
  }

  // Overdue Tasks
  if (overdueTasks.length > 0) {
    yPosition += 5;
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    doc.setFontSize(12);
    doc.setTextColor(220, 38, 38);
    doc.text('Overdue Tasks', 20, yPosition);
    yPosition += 8;
    doc.setFontSize(9);

    overdueTasks.forEach((task) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(`• ${task.name}`, 25, yPosition);
      yPosition += 5;
      doc.text(`  Assigned to: ${getUserName(task.assigneeId)}`, 25, yPosition);
      yPosition += 5;
      doc.text(`  Was due: ${formatDate(task.endDate)}`, 25, yPosition);
      yPosition += 8;
    });
    doc.setTextColor(0, 0, 0);
  }

  // Save
  doc.save(`${project.name.replace(/\s+/g, '_')}_Report.pdf`);
};
