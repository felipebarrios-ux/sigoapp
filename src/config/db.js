import { createClient } from '@libsql/client/web';

export const db = createClient({
  url: 'libsql://sigo-db-felipedbarrios.aws-sa-east-1.turso.io',
  authToken: 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTQzNDA3NzcsImlkIjoiMDFhMThlYmEtNDcwMS03MjM0LTljMTItZjE1YmI4ZWZiMjk0Iiwia2lkIjoiTVRianNrYVRtcVpkRzdpS0ZXQi11empTeVVYTm5LLVctbnpDRGJCV3NtRSIsInJpZCI6IjM2MTcyNmRhLTVlNzYtNDdkYS1hOThmLTViNTcxMjBmZDg1MiJ9.Juxg-Vq81_TkPKMoLyWJnbN4SWPX_c_4qzeduNYK1zTXuZi5VkT_jZNXDjpef4EV0XlcZDEj1V_TO7gnPVsVCQ',
});