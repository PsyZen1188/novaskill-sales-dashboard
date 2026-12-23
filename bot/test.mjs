// test.mjs — офлайн-тесты чистой логики parse.js (без sdk и без сети):
//   node --test test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { extractEmail } from './tgcloud/lib/parse.js';

test('обычный адрес', () => {
  assert.equal(extractEmail('ivan@example.ru'), 'ivan@example.ru');
});

test('адрес внутри текста', () => {
  assert.equal(extractEmail('мой e-mail: a.b+c@sub.domain.co, жду ответа'), 'a.b+c@sub.domain.co');
});

test('несколько адресов — берём первый', () => {
  assert.equal(extractEmail('one@first.io и two@second.io'), 'one@first.io');
});

test('без адреса — null', () => {
  assert.equal(extractEmail('привет, как дела'), null);
  assert.equal(extractEmail(''), null);
  assert.equal(extractEmail(null), null);
});

test('неполный адрес не принимаем', () => {
  assert.equal(extractEmail('иван@собачка'), null);
  assert.equal(extractEmail('a@b'), null);
  assert.equal(extractEmail('a@b.c'), null); // TLD из одной буквы
});

test('точки и дефисы в домене', () => {
  assert.equal(extractEmail('x@my-company.example-name.com'), 'x@my-company.example-name.com');
});
