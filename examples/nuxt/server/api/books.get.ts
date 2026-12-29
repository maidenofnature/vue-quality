export default defineEventHandler(event => {
  const id = getQuery(event).id
  if (id !== 'a' && id !== 'b') throw createError({ statusCode: 404 })
  return { title: id === 'a' ? 'Map of the Moon' : 'Atlas of Mars' }
})
