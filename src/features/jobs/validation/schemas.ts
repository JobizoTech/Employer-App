import * as yup from 'yup';

export const postJobSchema = yup.object({
  branch: yup.string().default('').required('Select a branch'),
  department: yup.string().default('').required('Select a department'),
  profession: yup.string().default('').required('Select a profession'),
  qualification: yup.string().default('').required('Select a qualification'),
  specialization: yup.string().default('').required('Select a specialization'),
  experience: yup.string().default('').required('Select an experience range'),
  skills: yup.array(yup.string().required()).default([]).required(),
});

export type PostJobValues = yup.InferType<typeof postJobSchema>;
