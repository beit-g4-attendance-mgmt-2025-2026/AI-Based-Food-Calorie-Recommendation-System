import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

const handleErrorResponse = (err: unknown) => {
  let status = 500;
  let message = 'Internal Server Error';
  let details = null;

  if (err instanceof ZodError) {
    details = err.flatten().fieldErrors;
    status = 400;
    message = 'Validation Error';
  } else if (typeof err === 'string') {
    message = err;
  } else {
    console.error(err);
  }

  return NextResponse.json(
    {
      message,
      success: false,
      details,
      status,
    },
    { status }
  );
};

const handleActionErrorResponse = (err: unknown) => {
  let message = 'Internal Server Error';
  let details = null;

  if (err instanceof ZodError) {
    details = err.flatten().fieldErrors;
    message = 'Validation Error';
  } else if (typeof err === 'string') {
    message = err;
  } else {
    console.error(err);
  }

  return {
    message,
    success: false as const,
    details,
  };
};

export { handleActionErrorResponse, handleErrorResponse };
