import { AppController } from './app.controller';
it('delegates the principal response', () => {
  const service = {
    getData: jest.fn().mockReturnValue({ message: 'Hello API' }),
  };
  expect(new AppController(service).getData()).toEqual({
    message: 'Hello API',
  });
  expect(service.getData).toHaveBeenCalledTimes(1);
});
