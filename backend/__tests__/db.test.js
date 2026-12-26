jest.mock('pg', () => {
  const client = { query: jest.fn(), release: jest.fn() };
  const connect = jest.fn();
  const Pool = jest.fn(() => ({ connect }));
  return { Pool, __client: client, __connect: connect };
});

const { Pool, __client, __connect } = require('pg');
const { initDB, pool } = require('../db');

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  Pool.mockClear();
  __connect.mockReset();
  __client.query.mockReset();
  __client.release.mockReset();
});

afterEach(() => {
  console.log.mockRestore();
});

describe('initDB', () => {
  test('создаёт таблицу tasks и освобождает соединение', async () => {
    __connect.mockResolvedValueOnce(__client);
    __client.query.mockResolvedValueOnce({});

    await initDB();

    expect(pool).toBeInstanceOf(Object);
    expect(__connect).toHaveBeenCalledTimes(1);
    expect(__client.query).toHaveBeenCalledWith(expect.stringMatching(/CREATE TABLE IF NOT EXISTS tasks/));
    expect(__client.release).toHaveBeenCalledTimes(1);
  });

  test('освобождает соединение и пробрасывает ошибку при сбое запроса', async () => {
    __connect.mockResolvedValueOnce(__client);
    __client.query.mockRejectedValueOnce(new Error('syntax error'));

    await expect(initDB()).rejects.toThrow('syntax error');
    expect(__client.release).toHaveBeenCalledTimes(1);
  });

  test('пробрасывает ошибку подключения', async () => {
    __connect.mockRejectedValueOnce(new Error('ECONNREFUSED'));

    await expect(initDB()).rejects.toThrow('ECONNREFUSED');
    expect(__client.release).not.toHaveBeenCalled();
  });
});
