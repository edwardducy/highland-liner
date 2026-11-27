import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BookingLookupResponse, CreateBookingRequest } from "#shared/schemas";
import { client } from "../api";

export class BookingNotFoundError extends Error {}

export function bookingQueryOptions(reference: string, contactEmail: string) {
  return queryOptions({
    queryKey: ["booking", reference, contactEmail],
    queryFn: () => fetchBooking(reference, contactEmail),
  });
}

export function useBooking(reference: string, contactEmail: string) {
  return useQuery(bookingQueryOptions(reference, contactEmail));
}

async function fetchBooking(
  reference: string,
  contactEmail: string,
): Promise<BookingLookupResponse> {
  const response = await client.api.bookings[":reference"].$get({
    param: { reference },
    query: { contact_email: contactEmail },
  });

  if (response.status === 404 || response.status === 400) {
    throw new BookingNotFoundError("We couldn't find a booking with that reference and email.");
  }

  if (!response.ok) {
    throw new Error("Couldn't load your booking. Check your connection.");
  }

  return response.json();
}

export function useCreateBooking(tripId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: CreateBookingRequest) => {
      const response = await client.api.bookings.$post({ json: request });
      const body = await response.json();

      if ("reference" in body) {
        return body.reference;
      }

      const message = "error" in body ? body.error : "Something went wrong";
      throw new Error(message);
    },
    onError: () => queryClient.invalidateQueries({ queryKey: ["trip-seats", tripId] }),
  });
}

export function usePayBooking(reference: string, contactEmail: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await client.api.bookings[":reference"].payment.$post({
        param: { reference },
        json: { contact_email: contactEmail },
      });
      const body = await response.json();

      if (response.status === 200) {
        return;
      }

      const message = "error" in body ? body.error : "Something went wrong";
      throw new Error(message);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["booking", reference, contactEmail] }),
  });
}
