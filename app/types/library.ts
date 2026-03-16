export interface CD {
  id: string;
  title: string;
  artist: string;
  totalCopies: number;
  availableCopies: number;
}

export interface BorrowedCD {
  borrowId: string;
  cdId: string;
  title: string;
  artist: string;
  borrowerName: string;
  borrowDate: string;
  dueDate: string;
  returnedDate?: string;
  penaltyPaid?: number;
}
