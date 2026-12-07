import type { Request, Response } from 'express';
import {
  createAdWithPayment,
  findAdById,
  findPackageById,
  listAdsByAdvertiser,
  listApprovedAds,
  listPackages,
  listPendingAds,
  reviewAd,
} from '../models/adModel.js';
import type { AdBody, ReviewBody } from '../validators/adValidators.js';
import { HttpError } from '../utils/httpError.js';
import { currentUser, idParam } from '../utils/request.js';

export async function getPackages(_req: Request, res: Response): Promise<void> {
  res.json({ packages: await listPackages() });
}

export async function postAd(req: Request, res: Response): Promise<void> {
  const { card, ...ad }: AdBody = req.body;
  // El importe sale del catálogo, nunca del cliente.
  const pack = await findPackageById(ad.packageId);
  if (!pack) throw new HttpError(400, 'El paquete elegido no existe');

  const id = await createAdWithPayment(currentUser(req).id, ad, pack.price, card.number.slice(-4));
  res.status(201).json({ ad: await findAdById(id) });
}

export async function getMyAds(req: Request, res: Response): Promise<void> {
  res.json({ ads: await listAdsByAdvertiser(currentUser(req).id) });
}

export async function getPendingAds(_req: Request, res: Response): Promise<void> {
  res.json({ ads: await listPendingAds() });
}

export async function getApprovedAds(_req: Request, res: Response): Promise<void> {
  res.json({ ads: await listApprovedAds() });
}

export async function patchReview(req: Request, res: Response): Promise<void> {
  const body: ReviewBody = req.body;
  const id = idParam(req);
  const existing = await findAdById(id);
  if (!existing) throw new HttpError(404, 'El anuncio no existe');
  if (!(await reviewAd(id, body.status, currentUser(req).id))) throw new HttpError(409, 'Este anuncio ya fue revisado');
  res.json({ ad: await findAdById(id) });
}
