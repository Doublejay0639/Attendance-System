import axios from "axios";
import FormData from "form-data";


const FACE_SERVICE_URL = process.env.FACE_SERVICE_URL || "http://127.0.0.1:8000";


// export const uploadImage = () => {

// }

export const uploadFacialImage = async(matricNumber, file) => {

  const form = new FormData();
  form.append("matricNumber", matricNumber)
  form.append("image", file.buffer, {
    filename: file.originalname,
    contentType: file.mimetype
  } );

  const response = await axios.post(
    `${FACE_SERVICE_URL}/enrollment/save`,
    form,
    {
      headers: form.getHeaders(),
      timeout: 15000,
    }
  );

  return response.data

}


export const verifyFace = async (matricNumber, file) => {
  const form = new FormData();
  form.append("matricNumber", matricNumber)
  form.append("image", file.buffer, {
    filename: file.originalname,
    contentType: file.mimetype
  } );

  const response = await axios.post(
    `${FACE_SERVICE_URL}/enrollment/verify`,
    form,
    {
      headers: form.getHeaders(),
      timeout: 15000,
    }
  );

  return response.data
}