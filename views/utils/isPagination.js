const paginate = async (model, query = {}, reqquery = {}, Option = {}) => {
  const { page = 1, limit = 2, sort = "-createdAt" } = reqquery;

  const paginates = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort,
    ...Option
  };

  try {
    const result = await model.paginate(query, paginates);
    return {
      data: result.docs,
      limit: result.limit,
      totalDocs: result.totalDocs,
      totalPages: result.totalPages,
      pagingCounter: result.pagingCounter,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      currentPage: result.page,   // ✅ FIX HERE
      prevPage: result.prevPage,
      nextPage: result.nextPage
    };
  } catch (error) {
    throw error;
  }
};

module.exports = paginate;
