import { useForm, type UseFormReturn, type FieldValues, type Resolver, type UseFormProps } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

export function useZodForm<T extends z.ZodType<FieldValues>>(
  schema: T,
  options: Omit<UseFormProps<z.infer<T>>, "resolver"> = {}
): UseFormReturn<z.infer<T>> {
  return useForm<z.infer<T>>({
    ...options,
    mode: "all",
    reValidateMode: "onSubmit",
    resolver: zodResolver(schema as z.ZodType<FieldValues, FieldValues>) as unknown as Resolver<z.infer<T>>,
  });
}
