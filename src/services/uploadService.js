const { supabase } = require(
  '../config/supabase'
)

const path = require('path')

const uploadToSupabase = async (
  file
) => {
  const ext = path.extname(
    file.originalname
  )

  const fileName = `${Date.now()}${ext}`

  const { error } =
    await supabase.storage
      .from('reports')
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
      })

  if (error) {
    console.log(error)

    throw new Error(error.message)
  }

  const { data } = supabase.storage
    .from('reports')
    .getPublicUrl(fileName)

  return data.publicUrl
}

module.exports =
  uploadToSupabase