import {
    useMutation,
    UseMutationOptions,
    useQuery,
  } from "@tanstack/react-query";
  import { axios } from "@/config/axios.ts";
  
  export const useGet = <T=any>(
    path: string,
    queryKey: any[],
    params: any = undefined,
    enabled: boolean = true
  ) => {
    if (params) {
      queryKey.push(params);
      path = path + "?" + new URLSearchParams(params).toString();
    }
  
    return useQuery<T>({
      queryKey,
      queryFn: async (): Promise<T> => {
        const response = await axios.get(path);
        return response.data; // Ensure you're returning `response.data`
      },
      enabled,
    });
  };
  
  
  type MutationType = Omit<
    UseMutationOptions<any, unknown, any, unknown>,
    "mutationKey"
  >;
  export const usePost = (path: string, options: MutationType = {}) => {
    return useMutation({
      mutationKey: [path],
      mutationFn: async (data: any): Promise<any> => await axios.post(path, data),
      ...options,
    });
  };
  
  export const usePatch = (path: string, options: MutationType = {}) => {
    return useMutation({
      mutationKey: [path],
      mutationFn: async (data: any): Promise<any> =>
        await axios.patch(path, data),
      ...options,
    });
  };
  
  export const usePut = (path: string, options: MutationType = {}) => {
    return useMutation({
      mutationKey: [path],
      mutationFn: async (data: any): Promise<any> => await axios.put(path, data),
      ...options,
    });
  };
  
  export const useDelete = (path: string, options: MutationType = {}) => {
    return useMutation({
      mutationKey: [path],
      mutationFn: async (data: any): Promise<any> =>
        await axios.delete(path, { data }),
      ...options,
    });
  };
  
  export const useMultiPatch = (options: MutationType = {}) => {
    return useMutation({
      mutationKey: ["multi-patch"],
      mutationFn: async (
        requests: { path: string; data: any }[]
      ): Promise<any[]> => {
        const responses = await Promise.all(
          requests.map(({ path, data }) => axios.patch(path, data))
        );
        return responses.map((response) => response.data);
      },
      ...options,
    });
  };