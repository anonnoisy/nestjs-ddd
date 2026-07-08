import {
  createValidationException,
  formatValidationErrors,
} from './create-validation-exception';

describe('createValidationException', () => {
  it('formats validation errors by field', () => {
    const errors = formatValidationErrors([
      {
        property: 'name',
        constraints: {
          isNotEmpty: 'name should not be empty',
        },
      },
      {
        property: 'email',
        constraints: {
          isEmail: 'email must be an email',
          isNotEmpty: 'email should not be empty',
        },
      },
    ]);

    expect(errors).toEqual([
      {
        field: 'name',
        errors: ['name should not be empty'],
      },
      {
        field: 'email',
        errors: ['email must be an email', 'email should not be empty'],
      },
    ]);
  });

  it('formats nested validation errors with dot notation', () => {
    const errors = formatValidationErrors([
      {
        property: 'profile',
        children: [
          {
            property: 'address',
            children: [
              {
                property: 'city',
                constraints: {
                  isNotEmpty: 'city should not be empty',
                },
              },
            ],
          },
        ],
      },
    ]);

    expect(errors).toEqual([
      {
        field: 'profile.address.city',
        errors: ['city should not be empty'],
      },
    ]);
  });

  it('creates a bad request exception response', () => {
    const exception = createValidationException([
      {
        property: 'password',
        constraints: {
          isNotEmpty: 'password should not be empty',
        },
      },
    ]);

    expect(exception.getResponse()).toEqual({
      message: [
        {
          field: 'password',
          errors: ['password should not be empty'],
        },
      ],
      error: 'Bad Request',
      statusCode: 400,
    });
  });
});
