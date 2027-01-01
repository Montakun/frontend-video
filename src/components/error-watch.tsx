"use client";

import { useEffect } from "react";
import { watchErrors } from "../lib/errors";

export function ErrorWatch() {
  useEffect(watchErrors, []);
  return null;
}
