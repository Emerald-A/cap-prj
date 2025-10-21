import { format, isAfter, isBefore, differenceInHours } from 'date-fns';

export const formatDate = (date: Date): string => {
  return format(date, 'MMM dd, yyyy');
};

export const formatDateTime = (date: Date): string => {
  return format(date, 'MMM dd, yyyy HH:mm');
};

export const isOverdue = (endDate: Date, status: string): boolean => {
  return status !== 'done' && isBefore(endDate, new Date());
};

export const isNearingDeadline = (endDate: Date, status: string): boolean => {
  if (status === 'done') return false;
  const hoursUntilDeadline = differenceInHours(endDate, new Date());
  return hoursUntilDeadline > 0 && hoursUntilDeadline < 24;
};

export const dateToInputValue = (date: Date): string => {
  return format(date, 'yyyy-MM-dd');
};

export const inputValueToDate = (value: string): Date => {
  return new Date(value);
};
